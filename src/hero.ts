// 地図の上の「自分」。火の鳥の羽根を帽子に挿した、旅の錬金術師の見習い
import { act } from './act.ts';
import { $ } from './dom.ts';
import { INK } from './ink.ts';
import { node, road, shape } from './road.ts';

const RIM = '#f3e6c0', RED = '#b43a28', DARK = '#7d241b';
const p = (d: string, f: string, w = 1.8) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`, l = (d: string, w = 1.3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const PACK = 'M-10-38Q-23-40-24-28L-23-14Q-16-9-8-13Z', CLOAK = 'M-7-41Q-15-28-16-10-1-3 16-10 14-29 7-41Z', FACE = 'M-10-54Q-12-37 2-36 15-37 14-54Z';
const HAT = 'M-24-53Q-15-59-11-61-10-79 5-88 14-91 21-84 13-84 12-79 14-69 15-61 23-59 28-53 2-49-24-53Z', FEATHER = 'M-8-63Q-24-70-25-90-13-88-7-75-5-69-8-63Z', BOOT = 'M-4-13H4V-4Q9-4 9 0H-4Z';
const boot = (x: number, k: number) => `<g transform="translate(${x} 0)"><g class="leg l${k}">${p(BOOT, '#5b3a24')}</g></g>`;
export const figure = `<svg viewBox="-40 -96 80 100" aria-hidden="true"><path d="${PACK}${CLOAK}${FACE}${HAT}${FEATHER}" fill="${RIM}" stroke="${RIM}" stroke-width="6"/>
${boot(-6, 0)}${boot(4, 1)}
<g class="body">${p(PACK, '#8a5f38')}${l('M-23-27Q-16-23-10-27M-17-25V-19', 1.2)}${p('M-24-40Q-26-44-22-45L-7-43V-37L-22-38Z', '#ead9ac', 1.4)}${p(CLOAK, RED)}${l('M-9-12Q-9-24-5-32M4-9Q5-22 3-32', 1.1, DARK)}
${p('M7-32Q17-29 20-23L16-18Q9-20 5-24Z', RED, 1.5)}<circle cx="24" cy="-15" r="13" fill="url(#glow)"/>${l('M19-20 24-23')}${p('M22-24H27V-19Q33-15 30-9 24-6 19-9 16-15 22-19Z', '#e6f2dc', 1.4)}<path d="M18.500-14Q24-12 31-14 31-9 24.500-8 18.500-9 18.500-14Z" fill="#3fb98f"/>
${p(FACE, '#ecc79c')}<g class="look"><circle cx="4" cy="-46.500" r="1.900" fill="${INK}"/><circle cx="11" cy="-46.500" r="1.900" fill="${INK}"/></g>${l('M6-41Q8-39 10.500-41')}<circle cx="-.500" cy="-42.500" r="2.200" fill="#d98a6c" opacity=".7"/>
${p('M-12-55Q-14-42-9-38-5-44-6-53Z', '#6b4326', 1.4)}${p('M-9-39Q2-34 12-39L11-33Q1-29-9-33Z', '#e2b04a', 1.5)}
<g class="plume"><circle cx="-16" cy="-78" r="14" fill="url(#glow)"/>${p(FEATHER, '#ef7a2a', 1.5)}<path d="M-10-67Q-20-74-22-85-13-80-10-67Z" fill="#ffd66b"/></g>${p(HAT, RED)}${p('M-11-61Q2-56 15-61L14.500-67Q2-62-10.500-67Z', '#e2b04a', 1.4)}${l('M-2-72Q0-79 6-82', 1.1, DARK)}</g></svg>`;

// 今いる円。0 なら、次に挑む円にいる
let here = 0;
export const settle = (n: number) => { here = n; };
export const whereabouts = (now: number) => here && here < now ? here : now;

type Spot = [x: number, y: number];
const FOOT = 5;                                            // 円の中心から足もとまで
const at = ([x, y]: Spot) => `translate(${x}px,${y + FOOT}px)`;
const map = () => shape($('road').clientWidth, road.get()!.now);
// 次の円のある方を向く
const left = (n: number, x: (n: number) => number) => x(n + 1) < x(n);
export const hero = (n: number, { x, y }: Pick<ReturnType<typeof shape>, 'x' | 'y'>) => `<div id="me" data-n="${n}" class="${left(n, x) ? 'left' : ''}" aria-hidden="true" style="transform:${at([x(n), y(n)])}"><span class="hero">${figure}</span></div>`;

const me = () => document.getElementById('me');
const inner = () => me()?.firstElementChild;

// 道の線に沿って n 番の円まで歩く。遠いときは、画面のすぐ外の道から現れる
export async function travel(n: number, ms?: number) {
  const e = me();
  if (!e) return;
  const from = +e.dataset.n!, { x, y, between } = map(), top = $('road').getBoundingClientRect().top;
  if (from === n) return;
  const dir = Math.sign(n - from), out = (k: number) => { const v = y(k) + top; return v < -20 || v > innerHeight + 90; };
  let a = n;
  while (a !== from && !out(a)) a -= dir;
  const steps = Math.abs(n - a) || 1, line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', between(Math.min(a, n), Math.max(a, n)));
  const all = line.getTotalLength(), N = steps * 24;
  const way = Array.from({ length: N + 1 }, (_, k): Spot => { const p = line.getPointAtLength(all * (dir > 0 ? k : N - k) / N); return [p.x, p.y]; });
  node(from)?.classList.remove('on'); node(n)?.classList.add('on');
  e.dataset.n = n + '';
  e.style.transform = at([x(n), y(n)]);
  e.classList.add('walk');
  const time = ms ?? Math.min(2600, 500 + steps * 380);
  // 曲がり道では、進む方へ向き直る
  const face = inner()!.firstElementChild!, turn = way.map((_, k) => { const q = way[Math.min(N, k + 2)], o = way[Math.max(0, k - 2)]; return q[0] < o[0] ? '-1 1' : '1 1'; });
  act(face, turn.map(scale => ({ scale, easing: 'steps(1)' })), time, { easing: 'linear', fill: 'none' });
  await act(e, way.map(p => ({ transform: at(p) })), time, { easing: 'linear' });
  e.classList.remove('walk');
  e.classList.toggle('left', left(n, x));
}
export const cheer = (delay = 0) => { const e = inner(); if (e) act(e, { transform: ['none', 'scale(1.1,.88)', 'translateY(-20px) rotate(-7deg)', 'none', 'translateY(-11px) rotate(6deg)', 'none'] }, 720, { delay }); };
// 足もとの円から生えてくる。帽子だけ出してようすを見てから、ニョキッと伸び上がる
export const arrive = (delay: number) => {
  const e = inner(), spot = node(+(me()?.dataset.n ?? 0)), up = (y: number, k = '') => ({ transform: `translateY(${y}px)${k}`, clipPath: `inset(-60px -40px ${y > 0 ? y + 3 : -40}px)` });
  if (!e || !spot) return;
  act(e, [{ ...up(74), opacity: 0 }, { ...up(72), opacity: 1, offset: .01 }, { ...up(44), offset: .16, easing: 'ease-out' }, { ...up(48), offset: .22 }, { ...up(47, ' rotate(-7deg)'), offset: .32 }, { ...up(47, ' rotate(7deg)'), offset: .44 }, { ...up(54), offset: .54, easing: 'ease-in' }, { ...up(0, ' scale(.86,1.2)'), offset: .68, easing: 'ease-out' }, { ...up(-20, ' scale(.93,1.1)'), offset: .78, easing: 'ease-in' }, { ...up(0, ' scale(1.17,.8)'), offset: .9 }, { ...up(0), opacity: 1 }], 1150, { delay });
  act(spot, { transform: ['none', 'scale(1.1)', 'none', 'none', 'scale(.94)', 'scale(1.16)', 'none'] }, 900, { delay, fill: 'none' });
};
