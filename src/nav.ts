import { DEBUG } from './debug.ts';
import { load } from './game.ts';
import { S, frontier, isDone, isOpen, reach, save } from './progress.ts';
import { settle, whereabouts } from './hero.ts';
import { look, node, road } from './road.ts';
import { act, begin, dusk, hurried, scene, screen, showing, stopShow } from './act.ts';
import { assemble, depart } from './enter.ts';
import { celebrate } from './show.ts';
import { PROLOGUE } from './plot.ts';
import { tell } from './tale.ts';
import { blast, clear, front } from './title.ts';
import { unroll } from './unroll.ts';

let quietUntil = 0;                                        // 地図のタップを無視する期限
let grand = false;                                         // 次に問題の画面を出すとき、組み上がる演出を見せるか

// 画面の切り替え。端末の「戻る」でも地図へ帰れるように、URL の # を使う
export function show() {
  const play = location.hash === '#play';
  if (!play && screen.get() === 'play') return retreat();
  stopShow();
  screen.update(play ? 'play' : 'map');
  if (play) {
    front.update(false);
    if (isDone(S.n)) S.moves = [];                         // 解き終えた盤面には戻らない
    load(true);
    if (grand) assemble();
  } else {
    const now = frontier();
    road.update({ now });
    look(node(DEBUG ? S.n : now) || node(now)!);
  }
  grand = false;
}
// 問題から地図へ戻る。その時の画面のまま暗くしてから切り替え、暗がりから巻物を開く
async function retreat() {
  const live = begin();
  grand = false;
  await act(dusk(), { opacity: [0, 1] }, 260);
  if (!live()) return;
  const rushed = hurried();
  stopShow();
  const now = frontier();
  screen.update('map');
  road.update({ now });
  look(node(whereabouts(now)) || node(now)!);              // 自分のいる円を見せる
  if (rushed) { quietUntil = Math.max(quietUntil, performance.now() + 400); return; }
  build(true);
}
// 地図が組み上がるところを見せる
async function build(dark = false) {
  const live = begin();
  if (dark) act(dusk(), { opacity: [1, 0] }, 320);
  await unroll(live, false, dark ? 200 : 0);
  if (!live()) return;
  stopShow();
  quietUntil = Math.max(quietUntil, performance.now() + 400);
}
// タイトルから地図へ。大釜が爆発し、煙が晴れると地図が組み上がる
export async function launch() {
  const live = begin();
  await blast();
  if (!live()) return;
  if (!S.told) {                                           // 物語の始まりは、最初の一度だけ
    await tell(PROLOGUE);
    if (!live()) return;
    S.told = 1; save(); scene();
  }
  front.update(false);
  clear();
  await unroll(live, true);
  if (!live()) return;
  stopShow();
  quietUntil = Math.max(quietUntil, performance.now() + 400);
}
function enter(n: number) {
  if (!isOpen(n)) return;
  if (n !== S.n || isDone(n)) S.moves = [];                // 解きかけの問題だけ続きから
  S.n = n; save(); grand = true; settle(n);
  if (location.hash === '#play') show(); else location.hash = 'play';
}
// 開発用。n 問目を、moves まで進めたところから始める。grandly なら、画面が組み上がる演出から
export function jump(n: number, moves: typeof S.moves, grandly: boolean) {
  reach(n); S.n = n; S.moves = moves; grand = grandly; settle(n);
  if (location.hash === '#play') show(); else location.hash = 'play';
}
// 開発用。n 問目まで来た人の地図を、組み上がるところから見せる
export function visit(n: number) {
  reach(n); S.n = n; S.moves = []; settle(n);
  if (location.hash === '#play') return leave();
  front.update(false);
  show(); build();
}
export const pick = (n: number) => { if (performance.now() > quietUntil && !showing.get() && isOpen(n)) depart(n, enter); };   // 演出をとばす連打で、地図の問題に入らないように

export const leave = () => history.back();                  // 地図へ戻る

// クリアしたら演出を見せて、次の問題へ進む。解き直しのときは地図で止まる
export const advance = (c: Parameters<typeof celebrate>[0]) => celebrate(c, {
  enter,
  rest() { quietUntil = performance.now() + 700; leave(); },
});
