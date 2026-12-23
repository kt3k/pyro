// 合成ルール・ステージ生成・ヒント探索。画面には依存しない。
// マスの値: 0 = 空き、1〜27 = 族(0:● 1:▲ 2:■) * 9 + 数字(1〜9)
export type Course = 'basic' | 'easy' | 'normal' | 'hard';
export type Move = [from: number, to: number];
export interface Stage {
  w: number;        // 横のマス数
  cells: number[];
  goal: number;     // 0 = 全部消す、それ以外 = その元素1つだけ残す
  tip?: string;
}

export const fam = (v: number) => Math.floor((v - 1) / 9);
export const num = (v: number) => (v - 1) % 9 + 1;
export const el = (f: number, n: number) => f * 9 + n;

// 合成結果。0 = 対消滅、-1 = 合成できない（10以上）
export function merge(a: number, b: number): number {
  const f = fam(a), g = fam(b), x = num(a), y = num(b);
  if (f === g) return x + y > 9 ? -1 : el(f, x + y);
  return x === y ? 0 : el(3 - f - g, Math.abs(x - y));
}

// 落下後に各マスへ来る元のマス番号（-1 = 空き）
export function fallMap(cells: number[], w: number): number[] {
  const h = cells.length / w, from: number[] = Array(cells.length).fill(-1);
  for (let c = 0; c < w; c++) {
    let k = h - 1;
    for (let r = h - 1; r >= 0; r--) if (cells[r * w + c]) from[k-- * w + c] = r * w + c;
  }
  return from;
}

export const adjacent = (i: number, j: number, w: number) =>
  Math.abs(i % w - j % w) + Math.abs(Math.floor(i / w) - Math.floor(j / w)) === 1;

// i を j に重ね、浮いた元素を落とす。できなければ null
export function play(cells: number[], i: number, j: number, w: number): number[] | null {
  if (!cells[i] || !cells[j] || !adjacent(i, j, w)) return null;
  const r = merge(cells[i], cells[j]);
  if (r < 0) return null;
  const t = cells.slice();
  t[i] = 0; t[j] = r;
  return fallMap(t, w).map(k => k < 0 ? 0 : t[k]);
}

export function moves(cells: number[], w: number): Move[] {
  const out: Move[] = [];
  for (let i = 0; i < cells.length; i++) for (const d of [-w, -1, 1, w]) {
    const j = i + d;
    if (cells[i] && cells[j] && adjacent(i, j, w) && merge(cells[i], cells[j]) >= 0) out.push([i, j]);
  }
  return out;
}

// goal: 0 = 全部消す、それ以外 = その元素1つだけ残す
export function isClear(cells: number[], goal: number): boolean {
  const left = cells.filter(Boolean);
  return goal ? left.length === 1 && left[0] === goal : left.length === 0;
}

// 全手順を調べ、各結末に「でたらめに触って」着く確率を返す
export function outcomes(start: number[], w: number): Map<number, number> {
  const n = start.filter(Boolean).length, fin = new Map<number, number>();
  const levels = Array.from({ length: n + 1 }, () => new Map<string, number>());
  levels[n].set(String.fromCharCode(...start), 1);
  for (let k = n; k >= 0; k--) {
    for (const [key, p] of levels[k]) {
      const s = Array.from(key, c => c.charCodeAt(0));
      if (k <= 1) {
        const g = Math.max(...s);
        fin.set(g, (fin.get(g) || 0) + p);
        continue;
      }
      const ms = moves(s, w);
      for (const [i, j] of ms) {
        const t = play(s, i, j, w)!, q = String.fromCharCode(...t);
        const level = levels[t.filter(Boolean).length];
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
  { w: 2, cells: [el(0, 3), el(0, 2)], goal: el(0, 5), tip: '同じ形は足し算。片方をもう片方へスワイプしよう。' },
  { w: 2, cells: [el(0, 5), el(1, 2)], goal: el(2, 3), tip: '違う形は引き算。形は「残りの1つ」に変わる。' },
  { w: 3, cells: [el(0, 1), el(0, 2), el(1, 3)], goal: 0, tip: '違う形で同じ数字なら、両方消える。' },
  { w: 3, cells: [el(0, 3), el(0, 2), el(1, 1)], goal: el(2, 4), tip: '合成する順番で、結果が変わる。' },
];
// [横, 縦, 素材数, 目標とする「でたらめに解ける確率」]
type Recipe = [w: number, h: number, n: number, chance: number];
const BASIC: Recipe[] = [[2, 2, 4, .2], [2, 2, 4, .1], [3, 2, 5, .06], [3, 2, 5, .03], [3, 2, 6, .015], [3, 2, 6, .006]];
const ENDLESS: Partial<Record<Course, Recipe[]>> = {
  easy: [[2, 2, 4, .1], [3, 2, 5, .06]],
  normal: [[3, 2, 6, .012], [3, 3, 7, .008]],
  hard: [[3, 3, 8, .003], [3, 3, 9, .002]],
};
export const COURSES: Course[] = ['basic', 'easy', 'normal', 'hard'];
export const BASIC_COUNT = FIXED.length + BASIC.length;

// 一本道の通し番号を、コースとその中の番号に直す
const EASY_END = 30, NORMAL_END = 60;
export function locate(n: number): { course: Course; no: number } {
  if (n <= BASIC_COUNT) return { course: 'basic', no: n };
  if (n <= EASY_END) return { course: 'easy', no: n - BASIC_COUNT };
  if (n <= NORMAL_END) return { course: 'normal', no: n - EASY_END };
  // その先は6問周期。難しい2問ごとに、easy と normal を交互に息抜きとして挟む
  const k = n - NORMAL_END - 1, round = Math.floor(k / 6), r = k % 6;
  if (r === 2) return { course: 'easy', no: EASY_END - BASIC_COUNT + 1 + round };
  if (r === 5) return { course: 'normal', no: NORMAL_END - EASY_END + 1 + round };
  return { course: 'hard', no: round * 4 + (r < 2 ? r : r - 1) + 1 };
}

function board(rand: () => number, w: number, h: number, n: number): number[] {
  const cells: number[] = Array(w * h).fill(0), height: number[] = Array(w).fill(0);
  for (let k = 0; k < n;) {
    const c = Math.floor(rand() * w);
    if (height[c] === h) continue;
    cells[(h - 1 - height[c]++) * w + c] = el(Math.floor(rand() * 3), 1 + Math.floor(rand() * 5));
    k++;
  }
  return cells;
}

// 同じ course と no からは必ず同じ問題ができ、必ず解ける。
export function stage(course: Course, no: number): Stage {
  if (course === 'basic' && no <= FIXED.length) return FIXED[no - 1];
  const rand = rng(COURSES.indexOf(course) * 1000003 + no * 7919);
  const list = ENDLESS[course];
  const [w, h, n, p] = list ? list[Math.floor(rand() * list.length)] : BASIC[no - 1 - FIXED.length];
  const wantVanish = rand() < .3;
  let best: Stage & { gap: number } | null = null;
  for (let t = 0; t < 40 && !(best && (best.gap < .3 || t >= 6)); t++) {
    const cells = board(rand, w, h, n);
    for (const [goal, chance] of outcomes(cells, w)) {
      const gap = Math.abs(Math.log10(chance / p)) + (wantVanish === !goal ? 0 : .25);
      if (!best || gap < best.gap) best = { w, cells, goal, gap };
    }
  }
  return best!;
}
