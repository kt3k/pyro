import { layout, load, onClear, st } from './board.ts';
import { $ } from './dom.ts';
import { sprite } from './elements.ts';
import * as L from './logic.ts';
import { drawMap, look, node, road } from './map.ts';
import { S, frontier, isDone, isOpen, save } from './progress.ts';
import { celebrate, stopShow } from './show.ts';

let focus = 0, quietUntil = 0;                             // 地図で見せる問題、地図のタップを無視する期限

// 画面の切り替え。端末の「戻る」でも地図へ帰れるように、URL の # を使う
function show() {
  stopShow();
  const play = location.hash === '#play';
  $('play').hidden = !play; $('map').hidden = play;
  if (play) {
    if (isDone(S.n)) S.moves = [];                         // 解き終えた盤面には戻らない
    load(true);
  } else { drawMap(); look(node(focus) || node(frontier())!); focus = 0; }
}
function enter(n: number) {
  if (!isOpen(n)) return;
  if (n !== S.n || isDone(n)) S.moves = [];                // 解きかけの問題だけ続きから
  S.n = n; save();
  if (location.hash === '#play') show(); else location.hash = 'play';
}
const pick = (n: number) => { if (performance.now() > quietUntil) enter(n); };   // 演出をとばす連打で、地図の問題に入らないように
addEventListener('hashchange', show);
$('road').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('.node'); if (b) pick(+b.dataset.n!); };
$('resume').onclick = () => pick(frontier());
$('back').onclick = () => history.back();

onClear(opens => celebrate(opens, {
  enter,
  rest(n) { focus = n; quietUntil = performance.now() + 700; history.back(); },
}));

const RULES: [number, number, string][] = [
  [L.el(0, 3), L.el(0, 2), '同じ形は足し算'],
  [L.el(0, 5), L.el(1, 2), '違う形は引き算、<br>残りの形になる'],
  [L.el(0, 2), L.el(1, 2), '違う形で同じ数字は<br>両方消える'],
];
$('rules').innerHTML = RULES.map(([a, b, t]) => { const r = L.merge(a, b); return `<li>${sprite(a)}＋${sprite(b)}＝${r ? sprite(r) : 'なし'}<span>${t}</span></li>`; }).join('');

// 画面の拡大縮小を止める。iPhone の Safari は viewport の指定だけでは止まらない
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

const ro = new ResizeObserver(() => {
  if (!$('veil').hidden) return;
  if (!$('play').hidden) { if (st) layout(); } else if (road?.W !== $('road').clientWidth) drawMap();
});
history.scrollRestoration = 'manual';                     // 地図の位置はこちらで決める
history.replaceState(null, '', location.pathname + location.search);   // 開いたときは必ず地図から
show();
ro.observe(document.querySelector('main')!);
