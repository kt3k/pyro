// 盤面の状態。画面には触らず、変化は Signal で知らせる
import { Signal } from '@kt3k/cell';
import { NAMES, label } from './elements.ts';
import * as L from './logic.ts';
import { S, isDone, markDone, save } from './progress.ts';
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
  done: boolean;        // この問題を一度でも解いたか
}
export const game = new Signal<Game | null>(null);
export const message = new Signal('');
export const hinted = new Signal<L.Move | null>(null);
// クリアの知らせ。opens は次の問題が新しく開くか
export const cleared = new Signal<{ no: number; goal: number; opens: boolean } | null>(null);

let uid = 0, run = 0;
export const values = (b: Board) => b.map(p => p ? p.v : 0);

// 1手進めた盤面を作る
function step(ps: Board, i: number, j: number, w: number): Board {
  const r = L.merge(ps[i]!.v, ps[j]!.v), t = ps.slice();
  t[i] = null; t[j] = r ? { id: ++uid, v: r, born: j } : null;
  return L.fallMap(values(t), w).map(k => k < 0 ? null : t[k]);
}

function show(stage: L.Stage, board: Board) {
  const cells = values(board), won = L.isClear(cells, stage.goal);
  if (won) { markDone(S.n); prepare(S.n + 1); }
  save();
  const stuck = !won && !L.moves(cells, stage.w).length;
  game.update({ run, no: S.n, stage, board, count: S.moves.length, won, stuck, done: isDone(S.n) });
  if (won) message.update(`クリア！ ${S.moves.length}手で完成。`);
  else if (stuck) message.update('もう合成できる組がない。最初からやり直そう。');
}

// S.n の問題を始める。keep なら保存した手順の続きから
export function load(keep = false) {
  const stage = stageOf(S.n), { w } = stage;
  const start = (): Board => stage.cells.map(v => v ? { id: ++uid, v } : null);
  let board = start();
  if (!keep) S.moves = [];
  for (const [i, j] of S.moves) {
    if (!L.play(values(board), i, j, w)) { S.moves = []; board = start(); break; }
    board = step(board, i, j, w);
  }
  run++;
  message.update(stage.tip || '');
  show(stage, board);
}

// i を j に合成する。できることは呼ぶ側が L.merge などで確かめておく
export function merge(i: number, j: number) {
  const { stage, board } = game.get()!;
  const opens = !isDone(S.n) && !isDone(S.n + 1), r = L.merge(board[i]!.v, board[j]!.v);
  S.moves.push([i, j]);
  message.update(r ? `${NAMES[r - 1]}ができた。` : '対消滅した。');
  show(stage, step(board, i, j, stage.w));
  if (game.get()!.won) cleared.update({ no: S.n, goal: stage.goal, opens });
}

export function hint() {
  const { stage, board } = game.get()!, path = L.solve(values(board), stage.w, stage.goal);
  hinted.update(path && [...path[0]]);
  if (!path) return message.update('この先にクリアはない。最初からやり直そう。');
  const [i, j] = path[0];
  message.update(`${label(board[i]!.v)}を${j === i - 1 ? '左' : j === i + 1 ? '右' : j < i ? '上' : '下'}へ。`);
}
