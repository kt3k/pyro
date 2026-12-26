// 元素の呼び方と見た目
import { say, words } from './i18n.ts';
import { flat, ink, oval } from './ink.ts';
import * as L from './logic.ts';

export const label = (v: number) => say('label', { s: words.shapes[L.fam(v)], n: L.num(v) });

export const COLOR = ['#ffc94d', '#ff7070', '#54dcb8', '#d5deee'];
type Spot = [r: number, turn: number];                     // 中心からの距離と、上から時計回りの角度（1で一周）
const dot = ([r, t]: Spot) => `${+(r * Math.sin(t * 2 * Math.PI)).toFixed(1)} ${+(-r * Math.cos(t * 2 * Math.PI)).toFixed(1)}`;
const ring = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0 ${r} ${r} 0 1 1 ${-r} 0Z`;
const poly = (n: number, r: number, t = 0) => 'M' + Array.from({ length: n }, (_, k) => dot([r, (k + t) / n])).join('L') + 'Z';
// 角を1つおきに結んだ2枚の多角形で、星の紋を作る
const star = (n: number, r: number, t = 0) => poly(n / 2, r, t / 2) + poly(n / 2, r, (1 + t) / 2);
const SIGN = [ring(31), poly(6, 35), poly(8, 34, .5), 'M0-37C11-37 9-26 19-25 32-24 36-12 32-2 30 6 37 12 31 22 24 34 12 27 3 33-8 40-22 34-27 25-31 17-24 11-31 2-38-8-33-22-20-24-10-26-12-37 0-37Z'];
const CREST = [ring(24) + Array.from({ length: 24 }, (_, k) => `M${dot([24, k / 24])}L${dot([30, k / 24])}`).join(''), star(6, 33), star(8, 33, .5), 'M-25-12Q-17-21-7-22M25 9Q22 20 11 23M-23 17Q-18 24-9 26M14-20Q23-18 26-10'];
// 台座の面取りと、紋の頂点に打った鋲。数字の背後には模様を入れない
const STONES = ['#a35810', '#af2344', '#087767', '#4a5674'].map((shadow, f) => {
  const c = COLOR[f], d = SIGN[f], n = [4, 6, 8, 0][f];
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
// 海の岩。上面だけに月明かりを当て、右の割れ目から足もとまでをひと続きの影にする
const cliff = 'M-30 16L-26-6-20-10-21-13-16-23-10-27-3-27 1-30 10-31 14-29 18-22 17-19 21-16 21-10 26-8 30 9 28 21 8 25-17 24Z';
const shade = '#181724';
const reef = ink(cliff, 4, shade) + flat(cliff, '#40485c')
  + flat('M-30 16L-26-6-20-10-21-13-16-23 5-20 1-9 4-5-2 5-4 20-17 24Z', '#8c989f')
  + flat('M-20-10L-21-13-16-23-9-21-15-10-11-8-17 3-20 2-26 16-30 16-26-6Z', '#636e7e')
  + flat('M-16-23L-10-27-3-27 1-30 10-31 14-29 5-20-5-20Z', '#ded9c3')
  + flat('M-12-22L0-24 6-27 14-29 5-20-5-20Z', '#b4bcb5')
  + flat('M5-20L14-29 18-22 17-19 21-16 21-10 15-14 8 1 12 5-4 20-2 5 4-5 1-9Z', '#626b7e')
  + flat('M-24 21L-17 0-20 13-12 6-9 8-4 0 1-4-2 5-4 20Z', '#596277')
  + flat('M12-27L7-20 6-15 3-9 6-5-1 6-4 20-6 22-3 4 2-5-6-4 0-7 0-10 4-19-12-22 5-21ZM-21-13L-14-14-8-13-4-16-8-12-14-12-18-8-17-12ZM21-10L14-12 10-5 15-8 17 3 21 9 25 5 24-7Z', shade)
  + flat('M-25-6L-17-10-22-5-27 2ZM-9-19L3-18-4-17-10-15ZM-5 4L1-4-4 8-8 11ZM-16-23L-10-27-3-27 1-30 10-31 2-29 0-27-9-26Z', '#f0e4c7')
  + ink('M-20-14L-16-22M13-28L16-23M17-18L20-16M22-9L25-7', .95, '#b7bfbd')
  + ink('M-11-26L-7-26M-1-25L5-27M-17-16L-14-20M-14-16L-12-19M-6-11L-8-8M-3-11L-10-2M-6-5L-11 2M-8 1L-10 5M9-19L14-24M8-15L15-22M7-11L14-18M8-9L12-14M7-5L10-9M5 0L14-7M3 5L14-4M2 9L14-1M22-5L26-1M23 0L27 4', .72, shade, .85);
// 波をかぶる岩棚と、そこに張りついたヒトデ
const ledge = 'M-32 19L-30 9-22 4-13 6-10 15 1 13 8 9 14-1 23-4 28 7 31 9 33 21 9 28-14 25Z';
const shelf = ink(ledge, 3, shade) + flat(ledge, '#363e52')
  + flat('M-32 19L-30 9-22 4-13 6-17 10-23 11-27 17ZM-10 15L1 13 8 9 6 14-4 18ZM8 9L14-1 23-4 18 1 16 11 12 13 8 21 3 21Z', '#7d8c97')
  + flat('M-30 9L-22 4-13 6-20 8ZM14-1L23-4 18 1 11 4ZM-10 15L1 13-4 16Z', '#cfceba')
  + ink('M-17 9L-20 15-26 17M-15 11L-16 15M-25 13L-23 10M10 9L13 5M10 12L14 7M18 1L16 11 12 13 10 18M25 6L23 13M28 10L26 14', 1, shade)
  + `<path d="M18 5Q20 5 20 1Q22 0 23 5L28 4Q28 6 24 8Q26 14 22 10L20 9Q14 14 17 10L18 8Q12 6 13 4Z" fill="#c2824b" stroke="${shade}"/>`
  + flat(oval(21, 7, 1.2) + oval(23, 6, .6) + oval(20, 5, .5), '#efd8a0');
// 水面は紋の縁より暗く。泡の先だけを細く白く抜く
const surf = flat('M-37 17Q-33 21-29 18T-18 18Q-13 22-5 20T11 19Q18 21 23 17T36 16Q33 18 36 21L27 25 30 26Q25 30 12 30L16 32Q1 36-14 32L-9 30Q-27 31-32 26L-28 24Q-36 23-37 17Z', '#295568')
  + flat('M-37 17Q-33 21-30 16Q-29 11-25 13Q-21 10-18 16Q-13 15-13 19Q-9 22-2 19Q-9 25-17 21Q-22 18-25 21Q-33 24-37 17ZM6 20Q14 20 18 16Q20 14 23 15Q25 11 29 13Q35 11 33 16L37 14Q33 21 26 18Q21 17 17 20T6 20Z', '#89b4b9')
  + flat('M-35 18Q-31 19-30 15Q-29 11-25 12Q-20 9-18 15Q-13 14-14 18Q-17 15-21 18Q-20 13-24 14Q-29 15-25 18Q-29 16-30 19ZM13 20Q17 15 23 15Q26 10 29 13Q34 11 33 16Q30 14 28 17Q28 14 24 17Q20 16 13 20Z', '#e0e3cd')
  + ink('M-29 24Q-24 21-18 23T-6 24M-14 28Q-7 28-2 26T10 25M17 24Q24 24 27 22M0 31L8 30', 1.1, '#80b4b8')
  + flat(oval(-34, 12, 1.3) + oval(-31, 8, .8) + oval(32, 8, 1.4) + oval(35, 11, .8) + 'M-33 5Q-37 2-35 1T-33 5ZM29 4Q29-1 31 0T29 4Z', '#d3e4d8');
export const ROCK = `<svg viewBox="-40 -40 80 80" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${reef}${shelf}${surf}</g></svg>`;

// からんだ蔦。数字は隠さない
const stem = 'M-38 20C-28 30-20 14-26 2S-22-28-6-31 20-38 34-24M38-14C26-16 34 4 28 14S10 36-4 31-26 34-34 34M-36-10C-30-20-20-14-24-4M20 34C24 24 34 28 38 22';
const bine = (d: string) => `<path d="${d}" fill="#5f9a4c" stroke="#10200f" stroke-width="1.6"/>`;
const VINES = `<g class="vine" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${stem}" stroke="#10200f" stroke-width="8"/><path d="${stem}" stroke="#4d7a3c" stroke-width="4.6"/><path d="${stem}" stroke="#93bf6a" stroke-width="1.2" stroke-dasharray="7 6"/>
${[[-27, 2, -60], [-8, -31, 20], [16, -34, -20], [29, 12, 70], [6, 32, 200], [-20, 31, 150], [33, -18, 60], [-33, 24, 240]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${bine('M0 0C-9-3-10-12 0-18 10-12 9-3 0 0Z')}<path d="M0-2V-13" stroke="#c4df93" stroke-width="1"/></g>`).join('')}</g>`;
export function sprite(v: number): string {
  const f = L.fam(v);
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true">${STONES[f]}<text y="12.5" text-anchor="middle" style="font-variant-numeric:lining-nums" font-family="'Grenze Gotisch',serif" font-weight="700" font-size="42" fill="${COLOR[f]}">${L.num(v)}</text>${L.tied(v) ? VINES : ''}</svg>`;
}
