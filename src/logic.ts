// 合成ルール・ステージ生成・ヒント探索。画面には依存しない。
// マスの値: 0 = 空き、1〜27 = 族(0:丸 1:六角 2:八角) * 9 + 数字(1〜9)、28〜36 = 水銀の1〜9、40 = 岩。蔦のからんだ元素は、元の値 + 64
export type Move = [from: number, to: number];
export interface Stage {
  w: number;        // 横のマス数
  cells: number[];
  goal: number;     // 0 = 全部消す、それ以外 = その元素1つだけ残す
  caught?: number;  // 天球の終わりだけにある、もう1つの結末。この元素を残すと、鳥をつかまえたことになる
  tip?: 'tip1' | 'tip2' | 'tip3' | 'tip4' | 'tip5' | 'tip6' | 'tip7' | 'choose';     // 添える説明。文は locales にある
}

export const ROCK = 40;                                    // 動かず、落ちず、合成もできない
export const VINE = 64;                                    // 蔦。落ちはするが、合成はできない。隣で合成すると、ほどける
export const QUICK = 3;                                    // 水銀の族。相手と同じ形になって、足し算になる
export const tied = (v: number) => v > VINE;
export const bare = (v: number) => tied(v) ? v - VINE : v;
export const fam = (v: number) => Math.floor((bare(v) - 1) / 9);
export const num = (v: number) => (bare(v) - 1) % 9 + 1;
export const el = (f: number, n: number) => f * 9 + n;
export const count = (cells: number[]) => cells.reduce((n, v) => n + (v && v !== ROCK ? 1 : 0), 0);   // 残っている元素の数

// 合成結果。0 = 対消滅、-1 = 合成できない（10以上）
export function merge(a: number, b: number): number {
  const x = num(a), y = num(b);
  let f = fam(a), g = fam(b);
  if (f === QUICK) f = g; else if (g === QUICK) g = f;
  if (f === g) return x + y > 9 ? -1 : el(f, x + y);
  return x === y ? 0 : el(3 - f - g, Math.abs(x - y));
}

// 落下後に各マスへ来る元のマス番号（-1 = 空き）
export function fallMap(cells: number[], w: number): number[] {
  const h = cells.length / w, from: number[] = Array(cells.length).fill(-1);
  for (let c = 0; c < w; c++) {
    let k = h - 1;
    for (let r = h - 1; r >= 0; r--) {
      if (cells[r * w + c] === ROCK) k = r;                // 岩の上に積もる
      if (cells[r * w + c]) from[k-- * w + c] = r * w + c;
    }
  }
  return from;
}

const free = (v: number) => v > 0 && v < ROCK;
export const adjacent = (i: number, j: number, w: number) =>
  Math.abs(i % w - j % w) + Math.abs(Math.floor(i / w) - Math.floor(j / w)) === 1;

// i を j に重ね、j の隣の蔦をほどく。まだ落とさない
export function mix(cells: number[], i: number, j: number, w: number): number[] {
  const r = merge(cells[i], cells[j]);
  return cells.map((v, k) => k === i ? 0 : k === j ? r : tied(v) && adjacent(k, j, w) ? bare(v) : v);
}
// i を j に重ね、浮いた元素を落とす。できなければ null
export function play(cells: number[], i: number, j: number, w: number): number[] | null {
  if (!free(cells[i]) || !free(cells[j]) || !adjacent(i, j, w)) return null;
  if (merge(cells[i], cells[j]) < 0) return null;
  const t = mix(cells, i, j, w);
  return fallMap(t, w).map(k => k < 0 ? 0 : t[k]);
}

export function moves(cells: number[], w: number): Move[] {
  const out: Move[] = [];
  for (let i = 0; i < cells.length; i++) for (const d of [-w, -1, 1, w]) {
    const j = i + d;
    if (free(cells[i]) && free(cells[j]) && adjacent(i, j, w) && merge(cells[i], cells[j]) >= 0) out.push([i, j]);
  }
  return out;
}

// goal: 0 = 全部消す、それ以外 = その元素1つだけ残す
export function isClear(cells: number[], goal: number): boolean {
  return goal ? count(cells) === 1 && cells.includes(goal) : count(cells) === 0;
}

// 結末ごとの易しさ。残り3個まででたらめに動かし、そこから先は読み切れる人が、その結末に着ける確率
const SIGHT = 3;
export function ease(start: number[], w: number): Map<number, number> {
  const n = count(start), fin = new Map<number, number>(), seen = new Map<string, Set<number>>();
  // この盤面から着ける結末
  const ends = (s: number[]): Set<number> => {
    const key = String.fromCharCode(...s), k = count(s);
    if (k <= 1) return new Set(k ? s.filter(free) : [0]);    // 蔦がからんだまま残ったら、行き止まり
    let out = seen.get(key);
    if (!out) { out = new Set(moves(s, w).flatMap(([i, j]) => [...ends(play(s, i, j, w)!)])); seen.set(key, out); }
    return out;
  };
  const levels = Array.from({ length: n + 1 }, () => new Map<string, number>());
  levels[n].set(String.fromCharCode(...start), 1);
  for (let k = n; k >= 0; k--) {
    for (const [key, p] of levels[k]) {
      const s = Array.from(key, c => c.charCodeAt(0));
      if (k <= SIGHT) { for (const g of ends(s)) fin.set(g, (fin.get(g) || 0) + p); continue; }
      const ms = moves(s, w);
      for (const [i, j] of ms) {
        const t = play(s, i, j, w)!, q = String.fromCharCode(...t), level = levels[count(t)];
        level.set(q, (level.get(q) || 0) + p / ms.length);
      }
    }
    levels[k].clear();
  }
  return fin;
}

// 今の盤面からクリアまでの手順。なければ null
export function solve(start: number[], w: number, goal: number): Move[] | null {
  const dead = new Set<string>();
  const go = (s: number[]): Move[] | null => {
    if (isClear(s, goal)) return [];
    const key = s.join();
    if (dead.has(key)) return null;
    for (const [i, j] of moves(s, w)) {
      const rest = go(play(s, i, j, w)!);
      if (rest) return [[i, j], ...rest];
    }
    dead.add(key);
    return null;
  };
  return go(start);
}

function rng(seed: number): () => number {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const FIXED: Stage[] = [
  { w: 2, cells: [el(0, 3), el(0, 2)], goal: el(0, 5), tip: 'tip1' },
  { w: 2, cells: [el(0, 5), el(1, 2)], goal: el(2, 3), tip: 'tip2' },
  { w: 3, cells: [el(0, 1), el(0, 2), el(1, 3)], goal: 0, tip: 'tip3' },
  { w: 3, cells: [el(0, 3), el(0, 2), el(1, 1)], goal: el(2, 4), tip: 'tip4' },
];

// 1周は、10問ずつの世界が6つ
export const LEG = 10, LAP = LEG * 6;
// n 問目の作り。易しさは周の終わりへ向けて下がり、世界の頭でひと息つき、終わりに山場が来る。2周目からは、難しめの範囲で同じ波を繰り返す
interface Recipe { w: number; h: number; n: number; rocks: number; vines: number; quick: number; ease: number }
const WAVE = [1.7, 1.1, 1, .9, .8, 1.5, 1, .85, .75, .6];
export function recipe(n: number, rand: () => number): Recipe {
  const at = (n - 1) % LAP, k = at % LEG, first = n <= LAP, t = at / (LAP - 1);
  const mean = first ? .62 * (.075 / .62) ** t : .2 * (.07 / .2) ** t;
  const size = first ? 4 + 3.6 * t : 6.2 + 1.8 * t;        // 元素の数。端数は、その割合で1つ多くする
  const world = Math.floor(at / LEG), more = first ? 1 : 2;   // 仕掛けは世界ごとに1つ。どちらも、2問目で初めて出る
  const vines = world === 1 && [1, 3, 4, 6, 7, 9].includes(k) ? more : 0, quick = world === 3 && [1, 2, 4, 6, 8, 9].includes(k) ? more : 0;
  const rocks = at < LEG && k % 2 && k > 4 || !first && at < LEG && k % 3 === 0 ? 1 : 0;   // 海には、ときどき岩がある
  const count = Math.max(4, Math.min(9, Math.floor(size + rand()) - (WAVE[k] > 1.2 ? 1 : 0)));
  const [w, h] = count + rocks <= 4 ? [2, 2] : count + rocks <= 6 ? [3, 2] : [3, 3];
  return { w, h, n: count, rocks, vines, quick, ease: Math.min(.85, mean * WAVE[k]) };
}

// 保存に使う名前。前からの記録を引き継ぐため、問題の作りを変えても、この割り振りは変えない
export function locate(n: number): { course: string; no: number } {
  if (n <= 10) return { course: 'basic', no: n };
  if (n <= 30) return { course: 'easy', no: n - 10 };
  if (n <= 60) return { course: 'normal', no: n - 30 };
  const k = n - 61, round = Math.floor(k / 6), r = k % 6;
  if (r === 2) return { course: 'easy', no: 21 + round };
  if (r === 5) return { course: 'normal', no: 31 + round };
  return { course: 'hard', no: round * 4 + (r < 2 ? r : r - 1) + 1 };
}

function board(rand: () => number, { w, h, n, rocks, vines, quick }: Recipe): number[] {
  const cells: number[] = Array(w * h).fill(0);
  for (let k = 0; k < rocks; k++) cells[w + Math.floor(rand() * w * (h - 1))] = ROCK;
  for (let k = 0; k < n;) {
    const c = Math.floor(rand() * w);
    let r = h - 1;
    while (r >= 0 && cells[r * w + c]) r--;                // 岩の下も、岩の上も、下から詰める
    if (r < 0) continue;
    cells[r * w + c] = el(Math.floor(rand() * 3), 1 + Math.floor(rand() * 5));
    k++;
  }
  const pickOne = () => { const at = cells.flatMap((v, i) => v < ROCK && v && fam(v) < QUICK ? [i] : []); return at[Math.floor(rand() * at.length)]; };
  for (let k = 0; k < quick; k++) { const i = pickOne(); cells[i] = el(QUICK, num(cells[i])); }
  for (let k = 0; k < vines; k++) cells[pickOne()] += VINE;
  return cells;
}

// 同じ番号からは必ず同じ問題ができ、必ず解ける
export function stage(n: number): Stage {
  if (n <= FIXED.length) return FIXED[n - 1];
  const rand = rng(n * 7919 + 17), plan = recipe(n, rand), { w } = plan, last = n === LAP;
  const vanish = last || rand() < .3;                      // 「全部消す」は、3問に1問ほど
  const miss = (p: number) => Math.abs(Math.log10(p / plan.ease));
  let best: Stage | null = null, gap = Infinity;
  for (let t = 0; t < 400 && !(gap < .1 || best && t >= (vanish ? 40 : 16)); t++) {
    const cells = board(rand, plan);
    if (cells.some((v, i) => v === ROCK && !cells[i - w])) continue;   // 岩には必ず元素が載っていて、遊びに関わる
    const ends = ease(cells, w);
    if (last) {                                            // 鳥をつかまえるほうが、放すよりも易しい
      const free = ends.get(0), [take, p] = [...ends].filter(([g]) => g).sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
      if (free && p > free * 1.3 && miss(free) < gap) { gap = miss(free); best = { w, cells, goal: 0, caught: take, tip: 'choose' }; }
    } else for (const [goal, p] of ends) if (fam(goal) < QUICK && vanish === !goal && miss(p) < gap) { gap = miss(p); best = { w, cells, goal }; }
  }
  if (n === 6) best!.tip = 'tip5';                         // 岩がはじめて出る問題
  if (n === LEG + 2) best!.tip = 'tip6';                   // 蔦が、はじめて出る問題
  if (n === LEG * 3 + 2) best!.tip = 'tip7';               // 水銀が、はじめて出る問題
  return best!;
}
