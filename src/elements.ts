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
const SIGN = [ring(30), poly(6, 33), poly(8, 33, .5)];
const CREST = [ring(24.5) + Array.from({ length: 24 }, (_, k) => `M${dot([25, k / 24])}L${dot([29, k / 24])}`).join(''), star(6, 31), star(8, 31, .5)];
export function sprite(v: number): string {
  const f = L.fam(v), c = COLOR[f];
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true"><g stroke="${c}" fill="none" stroke-linejoin="round"><path d="${SIGN[f]}" fill="${c}" fill-opacity=".16" stroke-opacity=".3" stroke-width="9"/><path d="${CREST[f]}" stroke-width="1.4" opacity=".75"/><path d="${SIGN[f]}" stroke-width="3"/></g><circle r="17" fill="#17151d" opacity=".78"/><text y="12" text-anchor="middle" style="font-variant-numeric:lining-nums" font-family="'Grenze Gotisch',serif" font-weight="700" font-size="40" fill="${c}">${L.num(v)}</text></svg>`;
}
