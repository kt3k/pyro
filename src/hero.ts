// 地図の上の「自分」。火の鳥の羽根を帽子に挿した、旅の錬金術師の見習い
import { act, cue } from './act.ts';
import { $ } from './dom.ts';
import { INK, flat, glow, ink, oval, path } from './ink.ts';
import { node, road, shape } from './road.ts';

const PACK = 'M-10-38Q-24-40-25-28L-24-15Q-21-10-8-13Z';
const CLOAK = 'M-6-39Q-11-19-20-12Q-7-3 16-10Q12-32 7-40Z';
// 師匠の長い衣と、首の後ろへおろした頭巾。色は頭巾をかぶった姿（master.ts）とそろえる
const ROBE = 'M-7-39Q-12-20-20-1Q-2 3 18-1Q15-26 8-40Z';
const COWL = 'M-13-31Q-25-33-32-19Q-34-33-25-43-17-50-8-46L13-45Q21-42 19-34 8-26-13-31Z';
const FACE = 'M-12-55Q-13-35 4-35Q18-35 16-53Z';
const HAT = 'M-28-53Q-23-59-13-62Q-8-91 9-88Q16-88 22-81Q12-85 12-78L16-63Q25-61 30-55Q11-48-28-53Z';
const FEATHER = 'M-10-62Q-21-64-25-75L-20-73Q-28-80-26-93Q-23-88-16-86L-17-81L-13-84Q-5-75-10-62Z';
const boot = (x: number, k: number) => `<g transform="translate(${x} 0)"><g class="leg l${k}">${path('M-4-13H4V-5Q10-4 9 0H-4Z', '#562c25', 1.6)}${ink('M-3-6H3M4-3H6', 1, '#eda75c')}</g></g>`;
const eyes = (x: number) => flat(oval(x, -45, 1.9, 2.65), INK) + flat(oval(x - .45, -46, .74), '#fffbee');

// 顔と帽子は同じ型紙を使い、師匠だけ色褪せた羽根と白髭に替える。師匠は荷物の代わりに頭巾を背にたらし、灯を持つ
export function apprentice(old = false): string {
  const coat = old ? '#27416b' : 'url(#silk)', hat = old ? '#995854' : 'url(#silk)';
  const gold = old ? '#b19562' : 'url(#leaf-gold)', hair = old ? '#dfdad0' : '#713225';
  const stitch = old ? '#f4bd6a' : '#ffb456', trim = old ? 'url(#leaf-gold)' : gold;
  const beard = path('M-8-41Q-8-26 4-18Q16-26 15-42Q11-38 7-41Q1-38-8-41Z', '#fff1d9', 1.5)
    + ink('M-4-36Q-2-28 3-25M10-35L8-29M-1-49L4-50M10-50L14-49', 1.4, '#b6a79c');
  const pack = path(PACK, '#965532', 1.8) + path('M-25-32L-10-30-12-24Q-21-22-25-25Z', '#c47a40', 1.3)
    + path('M-22-26H-18V-21H-22Z', gold) + path('M-25-33Q-30-40-23-41L-7-39V-32Z', '#ffe6a0', 1.6) + ink('M-25-34Q-22-36-24-39M-20-40V-33');
  const cloak = path(CLOAK, coat, 1.9) + flat('M-6-34Q-7-17-11-9L-18-12Q-10-22-6-34M12-12L3-9Q9-18 7-26Z', '#341530', .36)
    + ink('M-15-13Q-4-8 13-13M1-15L4-31', 1.3, stitch) + path('M-10-24Q-1-20 11-24L12-20Q0-15-12-20Z', '#633423', 1.2) + path('M-1-22L3-24 6-20 2-17Z', gold);
  const robe = path(ROBE, coat, 1.9) + flat('M-6-34Q-9-16-14-1L-20-1Q-11-18-6-34M12-1L4 0Q10-14 8-28Z', '#101a38', .4)
    + ink('M-17-6Q-2-2 16-6M0-28Q-4-14-4-3M6-28Q8-14 8-3', 1.5, stitch);
  const cowl = path(COWL, '#3569a2', 1.8) + flat('M-29-24Q-29-36-19-42-13-44-9-42-20-37-24-28Z', '#6fa6ba') + ink('M-14-33Q-20-36-26-29', 1.2);
  const flask = glow(14, 1, 26, -14) + path('M23-22H29V-19Q36-14 32-9Q27-5 20-9Q16-14 23-19Z', '#def8ed', 1.5)
    + flat('M19-15Q25-13 33-15Q34-7 26-8Q18-8 19-15Z', 'url(#glass)') + path('M22-25H30V-22H22Z', '#d7924f') + ink('M22-15L21-13', 1.8, '#fff');
  const lamp = glow(22, 1, 27, -11) + ink('M22-23Q27-27 27-20', 1.5) + path('M20-16L27-22 34-16Z', 'url(#leaf-gold)', 1.3) + path('M21-16H33V-4H21Z', '#ffe9a8', 1.4)
    + path('M27-6Q22-9 27-14 32-9 27-6Z', '#f0782c', .8) + path('M19-5H35V-2H19Z', 'url(#leaf-gold)', 1.2);
  return `<svg viewBox="-40 -96 80 100" aria-hidden="true">
<path d="${old ? COWL + ROBE : PACK + CLOAK}${FACE}${HAT}" fill="#ffe9ba" stroke="#ffe9ba" stroke-width="5"/>
${boot(-7, 0)}${boot(5, 1)}
<g class="body">
${old ? robe : pack + cloak}
${path('M7-32Q18-31 21-24L16-18Q10-19 5-24', coat, 1.6)}${ink('M14-21L18-26', 2, stitch)}
${path(oval(20, -22, 3.4, 3.2), '#ffcca0', 1.4)}
${old ? lamp + cowl : flask}
${old ? '' : path('M-5-35Q-15-37-23-29L-20-34-31-36Q-21-42-6-40Z', gold, 1.4)}
${path('M-11-39Q2-34 13-39L12-32Q1-28-11-33Z', trim, 1.5)}${path(oval(-6, -34, 3.1), '#42c3a1', 1.1)}
${path(FACE, old ? '#dfad86' : '#ffd1a1', 1.8)}${flat('M-9-52L15-53V-47Q4-51-7-44Z', '#c1694a', .55)}
${path('M-13-54Q-17-46-13-38L-10-41-8-37Q-4-42-4-47L1-45 4-51 8-49 11-54Z', hair, 1.4)}${ink('M-10-50L-11-45M-7-49L-7-47', 1, stitch)}
${flat(oval(.1, -41.7, 3, 1.8) + oval(14, -41, 1.5, 1.3), '#ef8768', .82)}
<g class="look">${eyes(4)}${eyes(12)}</g>${old ? beard : ink('M6-40Q8-37 10.5-40', 1.35)}
<g class="plume"><path d="${FEATHER}" fill="#ffe9ba" stroke="#ffe9ba" stroke-width="5"/>${glow(16, .85, -18, -77)}${path(FEATHER, old ? '#998678' : 'url(#feather)', 1.5)}
${ink('M-10-63Q-13-74-23-86M-14-72L-20-74M-16-77L-15-80', 1.4, old ? '#c0b09a' : '#fff3a0')}</g>
${path(HAT, hat, 1.9)}${flat('M22-81Q8-86 6-77L4-63 15-63 11-78Q11-85 22-81M-25-53Q2-60 27-55Q9-50-25-53', '#551536', .48)}
${ink('M-6-71Q-2-83 7-85M-21-56Q-11-61-2-59', 1.5, stitch)}
${path('M-13-62Q1-58 16-63L14-69Q2-64-11-68Z', gold, 1.4)}
${path('M-7-64L-2-70 3-63-2-57Z', '#ffdc75', 1.3)}${path(oval(-2, -63.6, 2.4, 3.1), '#138477', 1)}${flat(oval(-2.7, -65, .9), '#fff')}
</g></svg>`;
}
export const figure = apprentice();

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
  for (let k = 0; k * 360 + 100 < time; k++) cue('step', k * 360 + 100, k);
  // 曲がり道では、進む方へ向き直る
  const face = inner()!.firstElementChild!, turn = way.map((_, k) => { const q = way[Math.min(N, k + 2)], o = way[Math.max(0, k - 2)]; return q[0] < o[0] ? '-1 1' : '1 1'; });
  act(face, turn.map(scale => ({ scale, easing: 'steps(1)' })), time, { easing: 'linear', fill: 'none' });
  await act(e, way.map(p => ({ transform: at(p) })), time, { easing: 'linear' });
  e.classList.remove('walk');
  e.classList.toggle('left', left(n, x));
}
export const cheer = (delay = 0) => { const e = inner(); cue('hop', delay + 180); cue('hop', delay + 480); if (e) act(e, { transform: ['none', 'scale(1.1,.88)', 'translateY(-20px) rotate(-7deg)', 'none', 'translateY(-11px) rotate(6deg)', 'none'] }, 720, { delay }); };
// 足もとの円から生えてくる。帽子だけ出してようすを見てから、ニョキッと伸び上がる
export const arrive = (delay: number) => {
  const e = inner(), spot = node(+(me()?.dataset.n ?? 0)), up = (y: number, k = '') => ({ transform: `translateY(${y}px)${k}`, clipPath: `inset(-60px -40px ${y > 0 ? y + 3 : -40}px)` });
  if (!e || !spot) return;
  act(e, [{ ...up(74), opacity: 0 }, { ...up(72), opacity: 1, offset: .01 }, { ...up(44), offset: .16, easing: 'ease-out' }, { ...up(48), offset: .22 }, { ...up(47, ' rotate(-7deg)'), offset: .32 }, { ...up(47, ' rotate(7deg)'), offset: .44 }, { ...up(54), offset: .54, easing: 'ease-in' }, { ...up(0, ' scale(.86,1.2)'), offset: .68, easing: 'ease-out' }, { ...up(-20, ' scale(.93,1.1)'), offset: .78, easing: 'ease-in' }, { ...up(0, ' scale(1.17,.8)'), offset: .9 }, { ...up(0), opacity: 1 }], 1150, { delay });
  cue('pop', delay + 60, 0); cue('hop', delay + 560);
  act(spot, { transform: ['none', 'scale(1.1)', 'none', 'none', 'scale(.94)', 'scale(1.16)', 'none'] }, 900, { delay, fill: 'none' });
};
