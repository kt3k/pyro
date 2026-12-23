import { $ } from './dom.ts';
import { frontier, isDone } from './progress.ts';
import { prepare } from './stages.ts';
import * as World from './world.ts';

// 地図。下から上へ登る一本道で、クリアすると次の円が開く
const LOCK = '<svg class="lock" viewBox="0 0 20 24" aria-hidden="true"><path class="bow" d="M5 12V7a5 5 0 0 1 10 0v5"/><rect x="1" y="11" width="18" height="12" rx="2.5"/><circle class="hole" cx="10" cy="17" r="2"/></svg>';
// 描いた地図の座標
export let road: { x(n: number): number; y(n: number): number; W: number; step(n: number): string } | null = null;
export function drawMap(now = frontier()) {
  // 今いる世界の先を、さらに2つ分見せる
  const TEN = World.PATH.length, GAP = World.HEIGHT / TEN, places = Math.ceil(now / TEN) + 2, last = places * TEN;
  const tall = last * GAP, W = $('road').clientWidth;
  const x = (n: number) => W * World.PATH[(n - 1) % TEN], y = (n: number) => tall - GAP / 2 - (n - 1) * GAP;
  const curve = (n: number) => `C${x(n - 1)} ${y(n - 1) - GAP / 2} ${x(n)} ${y(n) + GAP / 2} ${x(n)} ${y(n)}`;
  const path = (to: number) => `M${x(1)} ${y(1)}` + Array.from({ length: to - 1 }, (_, k) => curve(k + 2)).join('');
  road = { x, y, W, step: n => `M${x(n - 1)} ${y(n - 1)}${curve(n)}` };
  let html = Array.from({ length: places }, (_, k) => World.place(k, tall - (k + 1) * World.HEIGHT)).join('') + '<p id="more">この先も道は続く</p>';
  html += `<svg viewBox="0 0 ${W} ${tall}" aria-hidden="true"><path d="${path(last)}"/><path id="trail" d="${path(last)}"/><path id="lit" d="${path(now)}"/></svg>`;
  for (let n = 1; n <= last; n++) {
    const open = n === now || isDone(n);
    html += `<button class="node${n === now ? ' now' : isDone(n) ? ' clear' : ''}" data-n="${n}" style="left:${x(n)}px;top:${y(n)}px" aria-label="第${n}問${n !== now && isDone(n) ? '、クリア済み' : open ? '' : '、まだ開いていない'}"${open ? '' : ' disabled'}>${n}${open ? '' : LOCK}</button>`;
  }
  $('road').style.height = tall + 'px';
  $('road').innerHTML = html;
  $('count').textContent = `${frontier() - 1}問クリア`;
  $('resume').textContent = `第${now}問に挑む`;
  prepare(now);
}
export const node = (n: number) => $('road').querySelector<HTMLButtonElement>(`[data-n="${n}"]`);
// 円を画面の下寄りに置き、これから進む先が広く見えるようにする
export const look = (e: Element, behavior: ScrollBehavior = 'auto') => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * .62, behavior });
