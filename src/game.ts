// 盤面の状態。画面には触らず、変化は Signal で知らせる
import { Signal } from '@kt3k/cell';
import { screen, showing } from './act.ts';
import { label } from './elements.ts';
import * as L from './logic.ts';
import { say } from './i18n.ts';
import { S, isDone, markDone, save, use, used } from './progress.ts';
import { play } from './sound.ts';
import { prepare, stageOf } from './stages.ts';

export interface Piece { id: number; v: number; born?: number }     // born は合成で生まれた地点
export type Board = (Piece | null)[];
export interface Game {
  run: number;          // 読み込むたびに変わる
  no: number;
  stage: L.Stage;
  board: Board;
  count: number;        // 手数
  won: boolean;
  stuck: boolean;
  retry: boolean;       // 「最初から」でやり直したか
  tries: number;        // これまでに、やり直したり諦めたりした回数
  done: boolean;        // この問題を一度でも解いたか
}
export const game = new Signal<Game | null>(null);
export const message = new Signal('');
export const hinted = new Signal<number[] | null>(null);          // ヒントで示す元素の位置
export const spoken = new Signal(false);                          // message が錬金術師の言葉か
const tell = (text: string, voice = false) => { spoken.update(voice); message.update(text); };
export const asking = new Signal(false);                         // 「諦める」を押して、どうするかを選んでいるか
// クリアの知らせ。opens は次の問題が新しく開くか
// caught は、天球の終わりで鳥をつかまえてしまったとき。解いたことにはならない
export const cleared = new Signal<{ no: number; goal: number; opens: boolean; caught: boolean } | null>(null);

// もう、どう動かしても解けない。陣の火が陰って知らせる。どの手が悪かったかは悟らせないように、解けなくなってからもう1手進み、さらに間を置く。その間に手を進めても、待ち時間は延びない
export const lost = new Signal(false);
let judge: ReturnType<typeof setTimeout> | undefined;
const doomed = (cells: number[], { w, goal, caught }: L.Stage) => !L.solve(cells, w, goal) && !(caught && L.solve(cells, w, caught));

const quiet = () => { clearTimeout(judge); judge = undefined; };
function darken() {
  judge = undefined;
  if (screen.get() !== 'play') return;                     // 地図へ離れたら、戻ったときに数え直す
  if (showing.get()) { judge = setTimeout(darken, 1000); return; }
  lost.update(true); tell(say('dead')); play('dim');
}

let uid = 0, run = 0, retry = false;
const tries = new Map<number, number>();                   // 問題ごとの、やり直しと諦めの回数。解いたら忘れる
const again = () => tries.set(S.n, (tries.get(S.n) ?? 0) + 1);
export const values = (b: Board) => b.map(p => p ? p.v : 0);

// 1手進めた盤面を作る
function step(ps: Board, i: number, j: number, w: number): Board {
  const t = L.mix(values(ps), i, j, w).map((v, k): Piece | null => !v ? null : k === j ? { id: ++uid, v, born: j } : { ...ps[k]!, v });
  return L.fallMap(values(t), w).map(k => k < 0 ? null : t[k]);
}

// prev は、1手前の盤面
function show(stage: L.Stage, board: Board, prev?: number[]) {
  const cells = values(board), steps = S.moves.length, caught = !!stage.caught && L.isClear(cells, stage.caught), won = caught || L.isClear(cells, stage.goal);
  if (caught) { S.moves = []; S.caught = 1; }              // もう一度、同じ盤面から選び直せる
  else if (won) { tries.delete(S.n); markDone(S.n); prepare(S.n + 1); }
  save();
  asking.update(false);
  const stuck = !won && !L.moves(cells, stage.w).length;
  game.update({ run, no: S.n, stage, board, count: steps, won, stuck, retry, tries: tries.get(S.n) ?? (used(S.n) ? 1 : 0), done: isDone(S.n) });
  if (won || stuck || !prev) { quiet(); lost.update(false); }   // 手詰まりのときは、陣が割れる
  else if (!lost.get() && !judge && doomed(prev, stage)) judge = setTimeout(darken, 2000 + Math.random() * 1500);
  if (caught) tell('');
  else if (won) tell(say('cleared', { n: steps }));
  else if (stuck) tell(say('stuck'));
}

// S.n の問題を始める。keep なら保存した手順の続きから
export function load(keep = false) {
  const stage = stageOf(S.n), { w } = stage;
  const start = (): Board => stage.cells.map(v => v ? { id: ++uid, v } : null);
  let board = start(), prev: number[] | undefined;
  if (!keep) S.moves = [];
  for (const [i, j] of S.moves) {
    if (!L.play(values(board), i, j, w)) { S.moves = []; board = start(); prev = undefined; break; }
    prev = values(board);
    board = step(board, i, j, w);
  }
  // 手詰まりのまま離れた問題は、割れた陣ではなく、最初の盤面から始める
  if (keep && S.moves.length && !L.isClear(values(board), stage.goal) && !L.moves(values(board), w).length) { again(); S.moves = []; board = start(); prev = undefined; }
  quiet(); lost.update(false);
  run++; retry = !keep;
  if (!keep) again();
  tell(stage.tip ? say(stage.tip) : '');
  show(stage, board, prev);
}

// 諦める。次に来たときは最初から始まる
export const forfeit = () => { again(); S.moves = []; save(); };

// i を j に合成する。できることは呼ぶ側が L.merge などで確かめておく
export function merge(i: number, j: number) {
  const { stage, board } = game.get()!;
  const opens = !isDone(S.n) && !isDone(S.n + 1), r = L.merge(board[i]!.v, board[j]!.v);
  S.moves.push([i, j]);
  tell(r ? say('made', { x: label(r) }) : say('gone'));
  show(stage, step(board, i, j, stage.w), values(board));
  if (!game.get()!.won) return;
  const caught = !!S.caught && !S.moves.length;            // つかまえたときだけ、手順が空に戻っている
  cleared.update({ no: S.n, goal: caught ? stage.caught! : stage.goal, opens: opens && !caught, caught });
}

// ヒントは1問に3回まで。使うたびに詳しくなり、やり直しても回数は戻らない
export const HINTS = 3;
export const lights = () => HINTS - used(S.n);
export function hint() {
  const { stage, board, won } = game.get()!, { w, goal } = stage, step = used(S.n) + 1;
  if (won || step > HINTS) return;
  const path = L.solve(values(board), w, goal);
  if (!path) { hinted.update([]); return tell(say('dead'), true); }        // 行き止まりを教えるだけなら、回数は減らない
  use(S.n);
  const [i, j] = path[0], x = label(board[i]!.v);
  hinted.update(step === 1 ? [] : step === 2 ? [i] : [i, j]);
  if (step === 1) {                                        // 解き方の終わりの形だけを教える
    const end = path.slice(0, -1).reduce((c, [a, b]) => L.play(c, a, b, w)!, values(board)), [a, b] = path[path.length - 1];
    tell(say('h1', { a: label(end[a]), b: label(end[b]) }), true);
  } else if (step === 2) tell(say('h2', { x }), true);
  else tell(say('h3', { x, d: say(j === i - 1 ? 'left' : j === i + 1 ? 'right' : j < i ? 'up' : 'down') }), true);
}
export const refuse = (why: 'noPair' | 'over' | 'tip5' | 'tip6') => tell(say(why));
