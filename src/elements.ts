// 元素の名前と見た目
import { say, words } from './i18n.ts';
import * as L from './logic.ts';

export const NAMES = words.names;
export const label = (v: number) => say('label', { s: words.shapes[L.fam(v)], n: L.num(v) });

export const COLOR = ['#ffc94d', '#ff7070', '#54dcb8'];
type Spot = [r: number, turn: number];                     // 中心からの距離と、上から時計回りの角度（1で一周）
const dot = ([r, t]: Spot) => `${+(r * Math.sin(t * 2 * Math.PI)).toFixed(1)} ${+(-r * Math.cos(t * 2 * Math.PI)).toFixed(1)}`;
const ring = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0 ${r} ${r} 0 1 1 ${-r} 0Z`;
const poly = (n: number, r: number, t = 0) => 'M' + Array.from({ length: n }, (_, k) => dot([r, (k + t) / n])).join('L') + 'Z';
// 角を1つおきに結んだ2枚の多角形で、星の紋を作る
const star = (n: number, r: number, t = 0) => poly(n / 2, r, t / 2) + poly(n / 2, r, (1 + t) / 2);
const SIGN = [ring(31), poly(6, 35), poly(8, 34, .5)];
const CREST = [ring(24) + Array.from({ length: 24 }, (_, k) => `M${dot([24, k / 24])}L${dot([30, k / 24])}`).join(''), star(6, 33), star(8, 33, .5)];
// 台座の面取りと、紋の頂点に打った鋲。数字の背後には模様を入れない
const STONES = ['#a35810', '#af2344', '#087767'].map((shadow, f) => {
  const c = COLOR[f], d = SIGN[f], n = [4, 6, 8][f];
  const studs = Array.from({ length: n }, (_, k) =>
    `<path transform="translate(${dot([f ? 30 : 27, (k + (f === 2 ? .5 : 0)) / n])})" d="M0-3L2.5 0 0 3-2.5 0Z" fill="#fff5cf" stroke="${shadow}" stroke-width=".8"/>`).join('');
  return `<g stroke-linejoin="round" stroke="${c}">
<path d="${d}" transform="translate(0 2)" fill="${shadow}" stroke="${shadow}" stroke-width="5"/>
<path d="${d}" fill="${shadow}" stroke-width="3"/>
<path d="${d}" fill="url(#chiaroscuro)" stroke="#fff8d5" stroke-width="1.2" transform="scale(.95)"/>
<path d="${CREST[f]}" fill="none" stroke-width="2"/>
<circle r="21.5" fill="url(#midnight)" stroke-width="1.6"/>
<circle r="19" fill="none" stroke-width=".8" opacity=".5"/>
${studs}</g>`;
});
// 海の岩。元素より暗く、丸くない形にして、動かせないことが見てわかるようにする
export const ROCK = `<svg viewBox="-40 -40 80 80" aria-hidden="true"><g stroke="#120f18" stroke-linejoin="round" stroke-linecap="round">
<path d="M-35 28-33 4-21-13-14-30 6-34 19-22 31-9 36 27 20 34H-24Z" fill="#59606f" stroke-width="3"/>
<path d="M-14-30 6-34 19-22 3-13-21-13Z" fill="#8f98a3" stroke-width="1.4"/><path d="M-33 4-21-13 3-13-6 11Z" fill="#747d8b" stroke-width="1.4"/><path d="M3-13 19-22 31-9 36 27 17 15Z" fill="#444a59" stroke-width="1.4"/>
<path d="M-6 11 3-13 17 15 9 34H-10Z" fill="#646c7b" stroke-width="1.4"/><path d="M-27 8-20 18M-24 5-15 16M22 0 27 14M10-27-5-24M-2 20 4 28" fill="none" stroke-width="1.5" opacity=".7"/>
<path d="M-35 28Q-28 19-22 26-15 17-9 27-2 21 3 29 10 21 16 28 25 19 36 27L20 34H-24Z" fill="#3c6a58" stroke-width="1.5"/><circle cx="24" cy="19" r="3.4" fill="#d9ccb0" stroke-width="1.2"/><circle cx="-27" cy="17" r="2.6" fill="#d9ccb0" stroke-width="1.2"/></g></svg>`;
export function sprite(v: number): string {
  const f = L.fam(v);
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true">${STONES[f]}<text y="12.5" text-anchor="middle" style="font-variant-numeric:lining-nums" font-family="'Grenze Gotisch',serif" font-weight="700" font-size="42" fill="${COLOR[f]}">${L.num(v)}</text></svg>`;
}
