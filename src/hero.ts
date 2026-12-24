// 地図の上の「自分」。火の鳥の羽根を帽子に挿した、旅の錬金術師の見習い
import { act } from './act.ts';
import { $ } from './dom.ts';
import { INK } from './ink.ts';
import { node } from './road.ts';

const RIM = '#f3e6c0', RED = '#b43a28', DARK = '#7d241b';
const p = (d: string, f: string, w = 1.8) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`, l = (d: string, w = 1.3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const PACK = 'M-10-38Q-23-40-24-28L-23-14Q-16-9-8-13Z', CLOAK = 'M-7-41Q-15-28-16-10-1-3 16-10 14-29 7-41Z', FACE = 'M-10-54Q-12-37 2-36 15-37 14-54Z';
const HAT = 'M-24-53Q-15-59-11-61-10-79 5-88 14-91 21-84 13-84 12-79 14-69 15-61 23-59 28-53 2-49-24-53Z', FEATHER = 'M-8-63Q-24-70-25-90-13-88-7-75-5-69-8-63Z', BOOT = 'M-4-13H4V-4Q9-4 9 0H-4Z';
const boot = (x: number, k: number) => `<g transform="translate(${x} 0)"><g class="leg l${k}">${p(BOOT, '#5b3a24')}</g></g>`;
const ART = `<svg viewBox="-40 -96 80 100" aria-hidden="true"><path d="${PACK}${CLOAK}${FACE}${HAT}${FEATHER}" fill="${RIM}" stroke="${RIM}" stroke-width="6"/>
${boot(-6, 0)}${boot(4, 1)}
<g class="body">${p(PACK, '#8a5f38')}${l('M-23-27Q-16-23-10-27M-17-25V-19', 1.2)}${p('M-24-40Q-26-44-22-45L-7-43V-37L-22-38Z', '#ead9ac', 1.4)}${p(CLOAK, RED)}${l('M-9-12Q-9-24-5-32M4-9Q5-22 3-32', 1.1, DARK)}
${p('M7-32Q17-29 20-23L16-18Q9-20 5-24Z', RED, 1.5)}<circle cx="24" cy="-15" r="13" fill="url(#glow)"/>${l('M19-20 24-23')}${p('M22-24H27V-19Q33-15 30-9 24-6 19-9 16-15 22-19Z', '#e6f2dc', 1.4)}<path d="M18.500-14Q24-12 31-14 31-9 24.500-8 18.500-9 18.500-14Z" fill="#3fb98f"/>
${p(FACE, '#ecc79c')}<g class="look"><circle cx="4" cy="-46.500" r="1.900" fill="${INK}"/><circle cx="11" cy="-46.500" r="1.900" fill="${INK}"/></g>${l('M6-41Q8-39 10.500-41')}<circle cx="-.500" cy="-42.500" r="2.200" fill="#d98a6c" opacity=".7"/>
${p('M-12-55Q-14-42-9-38-5-44-6-53Z', '#6b4326', 1.4)}${p('M-9-39Q2-34 12-39L11-33Q1-29-9-33Z', '#e2b04a', 1.5)}
<g class="plume"><circle cx="-16" cy="-78" r="14" fill="url(#glow)"/>${p(FEATHER, '#ef7a2a', 1.5)}<path d="M-10-67Q-20-74-22-85-13-80-10-67Z" fill="#ffd66b"/></g>${p(HAT, RED)}${p('M-11-61Q2-56 15-61L14.500-67Q2-62-10.500-67Z', '#e2b04a', 1.4)}${l('M-2-72Q0-79 6-82', 1.1, DARK)}</g></svg>`;

// n 番の円の横で、道にも名札にもかからない側の足もと
const SIDE = [1, -1, 1, 1, 1, 1, -1, -1, -1, 1];
type Spot = [x: number, y: number];
const at = ([x, y]: Spot, s = '') => `translate(${x}px,${y}px)${s}`;
// 狭い画面では、はみ出さないように円へ寄る
const spot = (n: number, x: number, y: number, W = $('road').clientWidth): Spot => [Math.max(27, Math.min(W - 27, x + SIDE[(n - 1) % 10] * 54)), y + 26];
export const hero = (n: number, x: number, y: number) => `<div id="me" class="${SIDE[(n - 1) % 10] > 0 ? 'left' : ''}" aria-hidden="true" style="transform:${at(spot(n, x, y))}"><span>${ART}</span></div>`;

const me = () => document.getElementById('me');
const mid = (n: number): Spot => { const { left, top } = node(n)!.style; return [parseFloat(left), parseFloat(top)]; };
const inner = () => me()?.firstElementChild;

// 歩く。向きは進む方に合わせ、着いたら円の方を向く
async function walk(way: Spot[], n: number, ms: number) {
  const e = me();
  if (!e) return;
  const dx = way[way.length - 1][0] - way[0][0];
  e.classList.add('walk');
  e.classList.toggle('left', dx < 0);
  await act(e, way.map(p => ({ transform: at(p) })), ms, { easing: 'linear' });
  e.classList.remove('walk');
  e.classList.toggle('left', SIDE[(n - 1) % 10] > 0);
}
// 前の円から、光る道 line に沿って n 番へ
export function follow(line: SVGPathElement, n: number, ms: number) {
  const all = line.getTotalLength(), N = 40, a = spot(n - 1, ...mid(n - 1)), b = spot(n, ...mid(n));
  return walk(Array.from({ length: N + 1 }, (_, k): Spot => {
    const t = k / N, q = line.getPointAtLength(all * t), s = Math.max(0, 1 - t * 4) ** 2, e = Math.max(0, t * 4 - 3) ** 2, m = 1 - s - e;
    return [a[0] * s + b[0] * e + q.x * m, a[1] * s + b[1] * e + (q.y + 6) * m];
  }), n, ms);
}
// 離れた円を選んだときは、駆けつける。遠すぎるときは画面の端から
export function rush(n: number, ms: number) {
  const e = me();
  if (!e) return;
  const r = e.getBoundingClientRect(), o = e.parentElement!.getBoundingClientRect(), b = spot(n, ...mid(n));
  const a: Spot = [r.left - o.left, Math.max(-90, Math.min(innerHeight + 90, r.top)) - o.top];
  return walk([a, b], n, ms);
}
// 円の中へ飛び込む
export function dive(n: number, delay: number) {
  const e = inner();
  if (!e) return;
  const [cx, cy] = mid(n), k = cx - spot(n, cx, cy)[0];
  act(e, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: .22 }, { transform: `translate(${k / 2}px,-74px)`, offset: .62 }, { transform: `translate(${k}px,-26px) scale(.1)`, opacity: 1, offset: .98 }, { transform: `translate(${k}px,-26px) scale(0)`, opacity: 0 }], 460, { delay });
}
export const cheer = (delay = 0) => { const e = inner(); if (e) act(e, { transform: ['none', 'scale(1.1,.88)', 'translateY(-20px) rotate(-7deg)', 'none', 'translateY(-11px) rotate(6deg)', 'none'] }, 720, { delay }); };
export const arrive = (delay: number) => { const e = inner(); if (e) act(e, [{ transform: 'translateY(-150px) scale(.8)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', offset: .66 }, { transform: 'scale(1.16,.8)', offset: .8 }, { transform: 'none', opacity: 1 }], 520, { delay, easing: 'ease-in' }); };
// 荷物の位置。手に入れた元素をここへしまう
export const bag = (n: number): Spot => { const [x, y] = spot(n, ...mid(n)); return [x, y - 26]; };
