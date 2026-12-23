// 元素の名前と見た目
import * as L from './logic.ts';

export const NAMES = [
  'ルミニウム', 'エンベリウム', 'ソラニウム', 'オーリウム', 'ヘリアジウム', 'カンデニウム', 'アストリウム', 'フレアニウム', 'フェニキウム',
  'スピニウム', 'ラメンチウム', 'ルベリウム', 'コルニウム', 'ガルニウム', 'ヴェスピウム', 'クリムゾニウム', 'ドラコニウム', 'ティタノイウム',
  'モスニウム', 'ノクチウム', 'マリニウム', 'ヴェルジウム', 'アビシウム', 'シレニウム', 'グラシウム', 'レヴィアウム', 'オケアニウム'];
const SHAPES = ['丸', '三角', '四角'];
export const label = (v: number) => `${SHAPES[L.fam(v)]}の${L.num(v)}`;

export const COLOR = ['#ffc94d', '#ff7070', '#54dcb8'];
const sign = (f: number, a: string) => [
  `<circle r="30" ${a}/>`,
  `<path d="M0 -33 31 21H-31Z" stroke-linejoin="round" ${a}/>`,
  `<rect x="-26.5" y="-26.5" width="53" height="53" ${a}/>`][f];
export function sprite(v: number): string {
  const f = L.fam(v), c = COLOR[f];
  return `<svg viewBox="-40 -40 80 80" aria-hidden="true">${sign(f, `fill="${c}" fill-opacity=".16" stroke="${c}" stroke-opacity=".3" stroke-width="9"`)}${sign(f, `fill="none" stroke="${c}" stroke-width="3"`)}<text y="${f === 1 ? 16 : 14}" text-anchor="middle" font-family="'Grenze Gotisch',serif" font-weight="700" font-size="${f === 1 ? 34 : 43}" fill="${c}">${L.num(v)}</text></svg>`;
}
