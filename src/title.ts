// タイトル画面の絵と、地図へ飛び込む演出。工房の大釜に元素を投げ込むと、大爆発が起きる
import { Signal } from '@kt3k/cell';
import { act, wait } from './act.ts';
import { DEBUG } from './debug.ts';
import { $ } from './dom.ts';
import { COLOR, sprite } from './elements.ts';
import { figure } from './hero.ts';
import { say } from './i18n.ts';
import { DEFS, flat, glow, ink, oval, puff, put, range, reseed, rnd, seg, tex, type P } from './ink.ts';
import * as L from './logic.ts';

// 開いたときに一度だけ出す。言語を替えて読み直したときは出さない
export const front = new Signal(!DEBUG && !(() => {
  try { const back = sessionStorage.getItem('pyro-in'); sessionStorage.removeItem('pyro-in'); return back; } catch { return null; }
})());

// 絵は横390、縦700の台の上に置く。台は画面に収まる大きさに伸び縮みする
const W = 390, H = 700, RIM = 490, OUT = 'cubic-bezier(.2,.8,.3,1)';
const spot = (x: number, y: number, w: number, h = w) => `left:${(x - w / 2) / W * 100}%;top:${(y - h / 2) / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
const INK = '#120d13', line = (d: string, f: string, w = 2) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const full = (art: string, cls = '') => `<svg class="full ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${art}</svg>`;

// ---- 工房の絵 ----
const BRASS = '#c99a3e', WOOD = '#4a3324', PAPER = '#d8c79c', TINTS = ['#54a08c', '#b0504a', '#c9983f', '#5d6fa8', '#7d5f93'];
const shine = (d: string, w = 2, o = .4) => ink(d, w, '#fff6da', o), dark = (d: string, w = 1.2, o = .8) => ink(d, w, INK, o);
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
export const candle = (h: number) => line(`M-5 0V${-h}Q0 ${-h - 3} 5 ${-h}V0Z`, '#e8dcb8', 1.4) + flat(`M-5 ${-h}q-1 9 2 9t2-5 3 1 3-5Z`, '#fff6da') + dark(`M0 ${-h}v-4`, 1.3) + glow(34, .9, 0, -h - 10) + flat(`M0 ${-h - 18}Q6 ${-h - 9} 0 ${-h - 3} -6 ${-h - 9} 0 ${-h - 18}Z`, '#ffb84a') + flat(`M0 ${-h - 13}Q3 ${-h - 8} 0 ${-h - 4} -3 ${-h - 8} 0 ${-h - 13}Z`, '#fff6da');
const skull = line('M-11-5Q-13-24 0-25 13-24 11-5L7-4V1H-7V-4Z', '#cfc3a2', 1.6) + flat(oval(-5, -12, 3.4, 4) + oval(5, -12, 3.4, 4) + 'M0-8L-2-4H2Z', INK) + dark('M-3-3V1M0-3V1M3-3V1M3-24L6-18 4-15', 1);
const book = (x: number, w: number, h: number, c: string) => line(box(x, -h, w, h), c, 1.5) + tex(box(x, -h, w, h), 'hatch', .5) + ink(`M${x + 2} ${-h + 6}h${w - 4}M${x + 2} ${-h + 9}h${w - 4}M${x + 2} -7h${w - 4}`, 1, '#e0c070', .7);
const stack = (list: [w: number, h: number, c: string, dx: number][]) => { let y = 0; return list.map(([w, h, c, dx]) => { y -= h; return line(box(dx - w / 2, y, w, h), c, 1.6) + flat(box(dx + w / 2 - 6, y + 2, 5, h - 4), PAPER) + dark(`M${dx + w / 2 - 6} ${y + h / 2}h5`, .8) + ink(`M${dx - w / 2 + 6} ${y + 1}v${h - 2}M${dx - w / 2 + 10} ${y + 1}v${h - 2}`, 1.2, '#e0c070', .8); }).join(''); };
// 棚に並ぶもの。どれも足もとが原点
const flaskArt = (c: string, h: number) => { const d = `M-4 ${-h}V${-h * .62}Q-14 ${-h * .5}-14 ${-h * .28}-14 0-8 0H8Q14 0 14 ${-h * .28} 14 ${-h * .5} 4 ${-h * .62}V${-h}Z`, q = -h * .34; return line(d, '#8fa3a844', 1.5) + flat(`M-13.5 ${q}Q0 ${q - 3} 13.5 ${q}Q14 0 8-1H-8Q-14 0-13.500 ${q}Z`, c, .9) + flat(oval(-4, q + 6, 1.6) + oval(5, q + 4, 1.2) + oval(2, q + 9, 1.8), '#fff', .45) + line(box(-5, -h - 5, 10, 6), '#a9794a', 1.2) + shine(`M-9 ${-h * .16}Q-11 ${-h * .3}-7 ${-h * .46}`); };
const jar = (c: string, h: number, inside: string) => line(box(-12, -h, 24, h), '#7f949a55', 1.5) + flat(box(-11, -h * .72, 22, h * .72 - 1), c, .75) + inside + line(box(-13, -h - 5, 26, 6), '#7a5434', 1.3) + shine(`M-8-5V${-h + 5}`) + (inside.includes('#e9e2c4') ? '' : line(box(-6, -h * .42, 14, 9), PAPER, .9) + dark(`M-4 ${-h * .42 + 3}h10M-4 ${-h * .42 + 6}h7`, .8));
const hourglass = line('M-9-34H9V-31Q9-22 2-17 9-12 9-3V0H-9V-3Q-9-12-2-17-9-22-9-31Z', '#b9cdd055', 1.4) + flat('M-7-27H7Q6-22 0-18-6-22-7-27ZM-8-2Q-5-9 0-9 5-9 8-2Z', '#e0b45a') + line(box(-12, -37, 24, 4) + box(-12, -3, 24, 4), '#7a5434', 1.2);
const scales = ink('M0 0V-36M-16-32H16M-7 0H7', 2.400, BRASS) + ink('M-16-32L-23-16H-9ZM16-32L9-20H23Z', .9, BRASS) + line('M-24-16H-8Q-10-10-16-10-22-10-24-16ZM8-20H24Q22-14 16-14 10-14 8-20Z', BRASS, 1.2) + line(oval(0, -38, 3), BRASS, 1);
const crystal = (c: string) => line('M-10 0L-13-14-7-22-2-12V0Z', c, 1.3) + line('M12 0L14-11 8-17 3-8V0Z', c, 1.3) + line('M-5 0L-6-22 1-34 7-21 6 0Z', c, 1.4) + shine('M-2-20L-1-3M-6-22L1-19 7-21', 1.1, .5);
const alembic = line('M-14 0Q-20-20-6-24V-30Q0-42 8-32L30-12 27-9 6-26V-24Q18-20 12 0Z', '#b87a4a', 1.5) + tex('M-14 0Q-20-20-6-24L6-24Q18-20 12 0Z', 'hatch', .6) + shine('M-11-5Q-13-14-7-19', 2, .5);
const things = [() => flaskArt(TINTS[0], 40), () => skull, () => book(-13, 8, 36, '#7a3b32') + book(-5, 9, 41, '#3f5a58') + book(4, 8, 33, '#6a5a86'), () => jar('#8d9a55', 34, flat(range(4, k => oval(-6 + k * 4, -8 - k % 2 * 7, 3.600)).join(''), '#e9e2c4') + flat(range(4, k => oval(-6 + k * 4, -8 - k % 2 * 7, 1.500)).join(''), INK)), () => hourglass, () => flaskArt(TINTS[1], 32), () => crystal('#7a6fb0'), () => scales,
  () => flaskArt(TINTS[3], 44), () => book(-14, 10, 38, '#8a6a34') + put(3, 0, 1, book(0, 9, 36, '#7a3b32'), false, 14), () => candle(18), () => jar('#b56a4a', 30, dark('M-6-6Q0-14 6-6M-5-13Q0-20 6-12', 1.4)), () => alembic, () => flaskArt(TINTS[4], 36), () => crystal('#5a9c8c'), () => flaskArt(TINTS[2], 30) + put(17, 0, .6, flaskArt(TINTS[1], 34))];
const shelf = (y: number, from: number, to: number, shift: number) => flat(box(from, y + 10, to - from, 13), '#0005') + range(Math.floor((to - from) / 39), k => put(from + 22 + k * 39 + rnd(-2, 2), y, rnd(.92, 1.08), things[(k * 5 + shift) % things.length]())).join('')
  + line(box(from, y, to - from, 10), WOOD) + tex(box(from, y, to - from, 10), 'plank', .8) + shine(`M${from} ${y + 1.5}H${to}`, 1, .18) + range(Math.ceil((to - from) / 156), k => line(`M${from + 30 + k * 156} ${y + 10}h9v8q0 9-9 12Z`, WOOD, 1.500)).join('');

// 尖った窓の向こうに、月夜の町が見える
const ARCH = 'M70 236V120Q74 34 195-14 316 34 320 120V236Z';
const windowArt = () => `<clipPath id="pane"><path d="${ARCH}"/></clipPath><path d="${ARCH}" fill="url(#dusk)" stroke="#0f0b12" stroke-width="22"/><g clip-path="url(#pane)">${glow(120, .9, 262, 96)}${flat(oval(262, 96, 30), '#f3e6bd')}${flat(oval(252, 88, 6, 5) + oval(270, 104, 8, 6) + oval(268, 84, 3.500), '#cdb988', .6)}
${flat(range(36, () => oval(rnd(74, 316), rnd(0, 170), rnd(.6, 1.600))).join(''), '#fff4d0', .85)}${flat(puff(120, 150, 34, 8, 9) + puff(286, 140, 30, 7, 8), '#8f8bb8', .35)}
${flat('M60 236V196L78 190 84 172 90 190 104 194V182L116 168 128 182V200H140V186L148 150 156 186V202H176V190L190 176 204 190V204H222V184L232 146 242 184V200H258V188L272 172 286 188V198H300L306 178 312 196H330V236Z', '#1a1a3c')}${flat(range(18, () => box(rnd(80, 306), rnd(204, 226), 2.400, 3.600)).join(''), '#ffcf6b', .9)}
${ink('M132 236V8M195 236V-20M258 236V8M60 92H330M60 164H330', 3, INK)}</g><path d="${ARCH}" fill="none" stroke="#443d4d" stroke-width="9"/>${range(13, k => { const a = Math.PI * (1 + k / 12), x = 195 + Math.cos(a) * 131, y = 118 + Math.sin(a) * 134; return dark(`M${x} ${y}l${Math.cos(a) * 9} ${Math.sin(a) * 9}`, 1.500); }).join('')}
${line(box(54, 232, 282, 12), '#4c4555')}${tex(box(54, 232, 282, 12), 'cross', .6)}`;
const herbs = (c: string, h: number) => ink('M0-40V0', 1.4, '#8a7350') + [-2, 2, -1, 1, 0].map(k => { const at = (t: number): P => [k * 6 * t ** .8, h * (1 - Math.abs(k) * .09) * t]; return ink(`M0 0Q${k * 4} ${h * .4} ${at(1).join(' ')}`, 1.5, '#5c6238') + range(6, q => { const [x, y] = at(.36 + q * .125); return [-1, 1].map(d => put(x, y, 1 - q * .06, line('M0 0Q7-3 10 5 3 6 0 0Z', c, .9), d < 0)).join(''); }).join(''); }).join('') + line(box(-5, -3, 10, 9), '#a9794a', 1.2) + dark('M-5 1H5', 1);
const garlic = ink('M0-40V48', 2, '#8a7350') + range(7, k => put(k % 2 ? 7 : -7, 2 + k * 7, .8, line('M0-8Q3-3 8 1 9 9 0 9-9 9-8 1-3-3 0-8Z', '#ddd2b4', 1.3) + dark('M0-6V8M-4 0Q-5 5-2 8M4 0Q5 5 2 8', .8))).join('');
const lantern = ink('M0-60V-18', 1.8, '#6b6d7c') + glow(74, 1) + line('M-11-12L0-21 11-12Z', BRASS, 1.500) + line(box(-9, -12, 18, 24), '#ffdf8a', 1.500) + flat('M0-7Q6 2 0 9-6 2 0-7Z', '#f0782c') + dark('M-3-12V12M3-12V12', 1.200) + line(box(-11, 12, 22, 5), BRASS, 1.400);
const web = (f: number) => ink(range(5, k => `M0 0L${f * Math.cos(k * .39) * 78} ${Math.sin(k * .39) * 78}`).join('') + range(5, q => range(4, k => { const s = 16 + q * 14, p = (n: number, z = 1) => `${f * Math.cos(n * .39) * s * z} ${Math.sin(n * .39) * s * z}`; return `M${p(k)}Q${p(k + .5, .82)} ${p(k + 1)}`; }).join('')).join(''), .9, '#d7d0e0', .32);
const owl = line('M-3 0Q-15-6-13-24-14-34-10-39L-4-35H6L12-39Q16-34 14-24 15-6 5 0Z', '#8a6a48', 1.700) + tex('M-3 0Q-15-6-13-24H14Q15-6 5 0Z', 'scale', .9) + line(oval(-5, -27, 6) + oval(7, -27, 6), '#efe0b4', 1.300) + flat(oval(-5, -27, 3.200) + oval(7, -27, 3.200), INK) + flat(oval(-4, -28, 1) + oval(8, -28, 1), '#fff') + line('M-1-24H3L1-19Z', BRASS, 1) + ink('M-4 0v4M0 0v4M4 0v4', 1.600, BRASS);
const cat = line('M16-2Q34 0 33-16 32-24 27-22 29-10 16-10Z', '#1c1822', 1.500) + line('M-14 0Q-18-20-6-26L-8-40 0-34H8L15-41 15-27Q24-16 20 0Z', '#1c1822', 1.600) + flat('M-3-26Q-1-31 3-27-1-23-3-26ZM7-27Q11-31 13-26 10-23 7-27Z', '#f2d04c') + ink('M0-27.500v3M10-27.500v3', 1.600, INK) + flat('M4-22h3l-1.500 2Z', '#d98a8a') + ink('M-2-20l-9-2M-2-18l-9 1M13-20l9-2M13-18l9 1M-6-1v-9M6-1v-9', .9, '#8d8599', .8) + ink('M-15-4Q-17-18-7-25', 1.300, '#6e6880', .8);
export const tome = line('M-34 0L-28-12Q-14-19 0-11 14-19 28-12L34 0Q14-8 0 0-14-8-34 0Z', PAPER, 1.700) + line('M-36 3L-34 0Q-14-8 0 0 14-8 34 0L36 3Q14-4 0 4-14-4-36 3Z', '#7a3b32', 1.500) + dark('M0-11V0M-24-10Q-14-15-5-10M-26-6Q-14-11-4-6M5-10Q14-15 24-10', 1, .7) + ink(oval(14, -6, 5, 2.600), 1, '#a5392c');
const mortar = line('M-13-16H13Q12 0 6 0H-6Q-12 0-13-16Z', '#7d7886', 1.600) + tex('M-13-16H13Q12 0 6 0H-6Q-12 0-13-16Z', 'cross', .5) + line('M2-15L14-34 19-31 8-14Z', '#a39dab', 1.400);
const scrolls = [[-9, 0, 82], [8, 0, 96], [0, -11, 88]].map(([x, y, t]) => put(x, y - 5, 1, line('M-5-19H5V19H-5Z', PAPER, 1.300) + line(oval(0, 19, 5, 2.400), '#b8a478', 1) + ink('M-5-2H5', 2.400, '#a5392c'), false, t - 90 + 90)).join('');

export const room = () => {
  const stones = [[1, 1], [79, 1], [-38, 43], [40, 43], [118, 43], [1, 85], [79, 85], [-38, 127], [40, 127], [118, 127]], tone = ['#28222f', '#2d2735', '#2a2432', '#26202d', '#302a38'];
  return `<defs><pattern id="wall" width="156" height="168" patternUnits="userSpaceOnUse"><path d="M0 0H156V168H0Z" fill="#17121c"/>${stones.map(([x, y], k) => `<path d="${seg([[x, y], [x + 76, y], [x + 76, y + 40], [x, y + 40]] as P[], true, 1.600)}" fill="${tone[k * 3 % 5]}"/>` + ink(`M${x + 3} ${y + 3}h${20 + k * 13 % 44}`, 1, '#574f63', .6) + ink(range(3, q => `M${x + 58 + q * 5} ${y + 38}l5-9`).join(''), .8, INK, .7) + (k % 3 === 1 ? dark(`M${x + 20} ${y}l5 9-4 8 7 9`, 1) : '') + flat(oval(x + 14 + k * 17 % 50, y + 12 + k * 7 % 18, 1.400) + oval(x + 24 + k * 11 % 40, y + 28, 1), INK, .6)).join('')}</pattern>
<pattern id="floor" width="130" height="60" patternUnits="userSpaceOnUse"><path d="M0 0H130V60H0Z" fill="#0f0b13"/>${[[2, 2, 62], [67, 2, 61], [-32, 32, 62], [33, 32, 62], [98, 32, 62]].map(([x, y, w], k) => `<rect x="${x}" y="${y}" width="${w}" height="27" rx="5" fill="${['#231c29', '#1f1925', '#1f1925', '#261f2d', '#1f1925'][k]}"/>` + ink(`M${x + 6} ${y + 4}h${w * .5}`, 1, '#4d4559', .5)).join('')}</pattern>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#11143a"/><stop offset="1" stop-color="#514a86"/></linearGradient><linearGradient id="gloom" x2="0" y2="1"><stop stop-color="#0c0910" stop-opacity=".75"/><stop offset=".3" stop-color="#0c0910" stop-opacity="0"/></linearGradient></defs>
<path d="M-1600-900H2000V640H-1600Z" fill="url(#wall)"/>${windowArt()}
${line('M-1600-28H2000V-6H-1600Z', '#3a281d')}${tex('M-1600-28H2000V-6H-1600Z', 'plank')}${put(-6, -4, 1, web(1))}${put(396, -4, 1, web(-1))}
${put(26, 40, .95, herbs('#7a8a4c', 40))}${put(52, 30, .8, herbs('#9a6a86', 38))}${put(368, 34, .9, garlic)}${put(341, 58, .9, lantern)}${range(8, k => put(-60 - k * 90, 38, 1, k % 3 ? herbs(k % 2 ? '#7a8a4c' : '#a8803c', 42) : lantern) + put(460 + k * 90, 38, 1, k % 3 ? k % 2 ? garlic : herbs('#7a8a4c', 42) : lantern)).join('')}
${shelf(196, -1140, 56, 9)}${shelf(196, 334, 1530, 2)}${shelf(292, -1140, 1530, 6)}${shelf(386, -1140, 1530, 13)}
<path d="M-1600-900H2000V640H-1600Z" fill="url(#gloom)"/>
<path d="M-1600 632H2000V1700H-1600Z" fill="url(#floor)"/>${line('M-1600 626H2000V636H-1600Z', '#3a281d')}
${ink([150, 138].map(r => `M${195 - r * 1.3} 668a${r * 1.3} ${r * .26} 0 1 0 ${r * 2.6} 0a${r * 1.3} ${r * .26} 0 1 0 ${-r * 2.6} 0`).join(''), 1.600, '#e9e2ff', .3)}
${put(14, 634, 1, stack([[56, 13, '#5a3f6b', 4], [48, 11, '#3f5a58', 0], [52, 12, '#7a3b32', 3]]) + put(2, -36, 1, candle(20)))}${put(370, 640, 1.050, stack([[62, 14, '#6b4a2c', 0], [54, 12, '#7a3b32', 3], [58, 12, '#3f5a58', -2]]) + put(-2, -38, 1, cat))}
${range(5, k => put(-90 - k * 170, 640, 1.100, [stack([[60, 14, '#7a3b32', 0], [52, 12, '#3f5a58', 4]]) + put(0, -26, 1, skull + put(0, -24, .7, candle(14))), mortar, tome, scrolls, crystal('#7a6fb0')][k]) + put(478 + k * 170, 642, 1.100, [scrolls, tome, stack([[60, 14, '#5a3f6b', 0], [50, 12, '#8a6a34', 3]]) + put(0, -26, 1, owl), mortar, skull][k])).join('')}${put(290, 232, .82, owl)}${put(100, 233, .62, candle(20))}
${put(352, 690, .82, tome)}`;
};
const HEX = range(6, k => [195 + Math.sin(k * Math.PI / 3) * 38, 545 - Math.cos(k * Math.PI / 3) * 38]), tri = (o: number) => [0, 2, 4].map(k => HEX[(k + o) % 6].join(' ')).join('L');
const BELLY = 'M62 455Q36 625 195 625T328 455Z', ring = (x: number, f: number) => ink(oval(x, 505, 13, 17), 7, INK) + ink(oval(x, 505, 13, 17), 3.600, BRASS) + line(`M${x - 8 * f} 482h${18 * f}v14h${-18 * f}Z`, '#5b5d6b', 2);
export const pot = () => `<g transform="translate(0 35)">${line('M96 600L82 632H100L122 614ZM294 600L308 632H290L268 614Z', '#25262d', 3)}${line(BELLY, '#2f3038', 4)}${tex('M250 455Q290 560 190 624Q360 630 328 455Z', 'cross', .9)}${flat('M328 455Q336 625 195 625 300 600 292 455Z', '#0006')}${ink('M84 497Q84 582 158 610', 7, '#6b6d7c', .6)}${ink('M96 500Q98 560 134 588', 2.400, '#a9abb8', .5)}
${line('M61 486Q195 530 329 486L330 497Q195 542 60 497Z', '#4a4c58', 1.800)}${flat(range(13, k => { const x = 74 + k * 20.200, u = (x - 195) / 134; return oval(x, 516.500 - u * u * 21, 2.600); }).join(''), BRASS)}${ring(56, 1)}${ring(334, -1)}
${ink(oval(195, 562, 44) + oval(195, 562, 38) + oval(195, 562, 18), 2, BRASS)}<g transform="translate(0 17)">${ink(`M${tri(0)}ZM${tri(1)}Z`, 2, BRASS)}</g>${ink(range(24, k => { const a = k * Math.PI / 12; return `M${195 + Math.cos(a) * 38} ${562 + Math.sin(a) * 38}L${195 + Math.cos(a) * 44} ${562 + Math.sin(a) * 44}`; }).join(''), 1.300, BRASS)}
${line(oval(195, 455, 146, 34), '#444652', 4)}${ink('M56 446Q90 424 195 423', 3, '#8d90a0', .7)}${ink(oval(195, 455, 136, 29.500), 1.400, INK, .8)}</g>`;
const brew = `<div class="brew" style="${spot(195, RIM, 252, 50)}"></div>`;
export const logs = () => `${[[96, 672, -14], [150, 678, 9], [238, 678, -9], [292, 672, 14]].map(([x, y, t]) => put(x, y, 1, line('M-40-9H36V9H-40Z', '#4b3222', 2) + tex('M-40-9H36V9H-40Z', 'plank', .9) + line(oval(36, 0, 6, 9), '#a9794a', 1.600) + ink(oval(36, 0, 3, 5), 1, INK), false, t)).join('')}${flat(range(14, k => oval(90 + k * 16, 684 + k * 5 % 8, 3 + k % 3, 2)).join(''), '#ff7a2a', .85)}`;
const flame = (h: number) => { const f = (k: number) => `M20 ${80 - h * k}C${20 + 4 * k} ${80 - h * .7 * k} ${20 + 22 * k} ${80 - h * .5 * k} ${20 + 20 * k} ${80 - h * .2 * k}C${20 + 19 * k} 84 ${20 - 19 * k} 84 ${20 - 20 * k} ${80 - h * .2 * k}C${20 - 20 * k} ${80 - h * .42 * k} ${20 - 7 * k} ${80 - h * .5 * k} 20 ${80 - h * k}Z`; return `<svg viewBox="0 0 40 80">${flat(f(1), '#e8501c')}${flat(f(.75), '#ff9a3c')}${flat(f(.45), '#ffe08a')}</svg>`; };
const gem = (k: number, n: number, x: number, y: number, size: number, cls: string) => `<div class="${cls}" style="${spot(x, y, size)};--c:${COLOR[k]}"><div class="gem${cls === 'jewel' ? ' bob' : ''}" style="width:100%;height:100%;animation-delay:${-k * 1.1}s">${sprite(L.el(k, n))}</div></div>`;
const GILT = '<defs><linearGradient id="gilt" x2="0" y2="1"><stop stop-color="#fff0bd"/><stop offset=".55" stop-color="#dcae55"/><stop offset="1" stop-color="#93692b"/></linearGradient></defs>';
const LETTERS: [string, number][] = [['P', 85], ['y', 145], ['r', 200], ['o', 247]], GEMS = [[0, 1, 78, 408, 68], [1, 2, 195, 414, 74], [2, 3, 312, 408, 68]];
const FLUNG = 9, BITS = 36;

export function picture() {
  reseed(7);
  return `<div class="stage">${full(room() + logs(), 'still')}
<h1 class="full" aria-label="Pyro">${full(GILT + LETTERS.map(([c, x]) => `<g class="letter"><text x="${x}" y="150">${c}</text></g>`).join(''))}</h1>
<div class="glow" style="${spot(195, RIM, 620)}"></div>${range(6, k => `<div class="steam" style="${spot(150 + k * 37 % 100, 465, 90)};animation-delay:${-k * .84}s"></div>`).join('')}
${range(9, k => `<div class="lick" style="${spot(95 + k * 25, 630, 44, 88)};animation-delay:${-k * .13}s">${flame(rnd(56, 78))}</div>`).join('')}
<div class="ghost beam" style="${spot(195, RIM - 330, 400, 680)}"></div><div class="full cauldron">${full(pot(), 'still pan')}${brew}${range(9, k => { const s = rnd(12, 26); return `<div class="boil" style="position:absolute;${spot(195 + (k * 53 % 190) - 95, RIM + k * 7 % 20 - 11, s)};animation-delay:${-k * .41}s"></div>`; }).join('')}</div>
<div class="ghost rays" style="${spot(195, RIM, 1100)}"></div>${range(3, k => `<div class="ghost shock" style="${spot(195, RIM, 200)};--c:${COLOR[k]}"></div>`).join('')}
${GEMS.map(([k, n, x, y, s]) => gem(k, n, x, y, s, 'jewel')).join('')}${range(BITS, k => `<i class="ghost bit" style="${spot(195, RIM, 13, 17)};--c:${[...COLOR, '#fff3c4'][k % 4]}"></i>`).join('')}
${range(FLUNG, k => gem(k % 3, k * 4 % 9 + 1, 195, RIM, 62, 'ghost flung')).join('')}<span class="hero" style="${spot(46, 646, 82, 103)}" aria-hidden="true">${figure}</span>
<button id="start">${say('start')}</button></div><div class="ghost flash"></div>`;
}

// 動かない絵は、画面に入る分だけを一度画像に焼いて、描き直しの手間を省く。焼けるまでと、画面の大きさが変わったときは元の絵を見せる
let baking = 0;
export async function bake() {
  const stage = $('front').querySelector('.stage'), id = ++baking;
  if (!stage) return;
  stage.querySelectorAll('.baked').forEach(e => e.remove());
  const k = stage.clientWidth / W, vw = innerWidth / k, vh = innerHeight / k, dpr = Math.min(3, devicePixelRatio);
  await Promise.all([...stage.querySelectorAll<SVGSVGElement>('.still')].map(async art => {
    art.style.display = '';
    const [x, y, w, h] = art.classList.contains('pan') ? [32, 450, 326, 226] : [(W - vw) / 2, (H - vh) / 2, vw, vh];   // 重ねる面積が広いほど重いので、釜は釜の分だけ
    const img = new Image(), canvas = document.createElement('canvas');
    canvas.width = Math.round(w * k * dpr); canvas.height = Math.round(h * k * dpr);
    img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="${x} ${y} ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${DEFS}${art.innerHTML}</svg>`);
    try { await img.decode(); } catch { return; }          // 焼けない端末では、元の絵のまま
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(done => canvas.toBlob(done)), still = new Image();
    if (!blob) return;
    still.className = 'baked'; still.alt = ''; still.src = URL.createObjectURL(blob);   // canvas のままだと1枚ずつ別の層になり、重ねるのが重い
    try { await still.decode(); } catch { return; } finally { URL.revokeObjectURL(still.src); }
    if (id !== baking || !art.isConnected) return;
    still.style.cssText = `position:absolute;left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
    art.after(still); art.style.display = 'none';
  }));
}

const CLOUDS = ['#e9dcf0', '#cfe9df', '#f4dfb4', '#efc9c4'];
// 大釜のふちに飛び乗り、三つの元素を投げ込む。釜は震えだし、爆発する。画面が煙で埋まるまで
export async function blast() {
  const box = $('front'), stage = box.querySelector<HTMLElement>('.stage')!, all = (s: string) => [...stage.querySelectorAll<HTMLElement>(s)], k = stage.clientWidth / W;
  const at = (x: number, y: number, more = '') => `translate(${x * k}px,${y * k}px)${more}`, BOOM = 2650, DROP = [1050, 1330, 1610];
  const start = stage.querySelector<HTMLButtonElement>('#start')!;
  start.disabled = true;
  act(start, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.92)', opacity: 1, offset: .3 }, { transform: 'scale(1.12)', opacity: 0 }], 320);

  // 自分は、ふちへ跳び、投げ込むたびに腕を振り、釜の震えにおびえ、吹き飛ばされて画面の手前へ消える
  const t = (ms: number) => ms / 3700, X = 24, Y = -151, toss = DROP.flatMap(d => [{ transform: at(X, Y, ' scale(1.08,.9)'), offset: t(d - 330) }, { transform: at(X, Y - 16, ' rotate(12deg)'), offset: t(d - 200) }, { transform: at(X, Y), offset: t(d - 70) }]);
  act(all('.hero')[0], [{ transform: at(0, 0), offset: 0 }, { transform: at(0, 0, ' scale(1.16,.78)'), offset: t(170), easing: 'ease-out' }, { transform: at(4, -225, ' rotate(-12deg) scale(.94,1.08)'), offset: t(430), easing: 'ease-in' }, { transform: at(X, Y, ' scale(1.14,.82)'), offset: t(630) }, ...toss, { transform: at(X, Y), offset: t(1760) },
    ...range(12, n => ({ transform: at(X + (n % 2 ? 3 : -3), Y - 2, ` rotate(${n % 2 ? 4 : -4}deg)`), offset: t(1850 + n * 60) })), { transform: at(X, Y, ' scale(1.16,.76)'), offset: t(BOOM - 50), easing: 'ease-out' },
    { transform: at(110, -330, ' rotate(300deg) scale(1.5)'), offset: t(BOOM + 380), easing: 'linear' }, { transform: at(170, -410, ' rotate(560deg) scale(2.4)'), offset: t(BOOM + 650), easing: 'ease-in' }, { transform: at(240, -1000, ' rotate(900deg) scale(4)'), offset: 1 }], 3700, { easing: 'ease-in-out' });

  // 元素が一つずつ弧を描いて飛び込み、中身の色が変わって、しぶきが上がる
  const liquid = all('.brew')[0], jewels = all('.jewel');
  DROP.forEach((d, n) => {
    const [, , x, y] = GEMS[n], to = 195 - x + (n - 1) * 34, down = RIM - y;
    act(jewels[n], [{ transform: at(0, 0) }, { transform: at((n - 1) * -14, -70, ' scale(1.25) rotate(-60deg)'), offset: .5, easing: 'ease-in' }, { transform: at(to, down - 14, ' scale(.8) rotate(200deg)'), opacity: 1, offset: .96 }, { transform: at(to, down, ' scale(.3) rotate(220deg)'), opacity: 0 }], 520, { delay: d - 500, easing: 'ease-out' });
    act(all('.shock')[n], [{ transform: at((n - 1) * 34, 0, ' scale(.1,.03)'), opacity: 1 }, { transform: at((n - 1) * 34, 0, ' scale(1.1,.27)'), opacity: 0 }], 420, { delay: d, easing: OUT, fill: 'forwards' });
    all('.bit').slice(n * 12, n * 12 + 12).forEach((e, q) => { const a = Math.PI * (1.1 + q / 11 * .8), r = 60 + q * 29 % 70; e.style.setProperty('--c', COLOR[n]); act(e, [{ transform: at((n - 1) * 34, 0), opacity: 1 }, { transform: at((n - 1) * 34 + Math.cos(a) * r, Math.sin(a) * r), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: at((n - 1) * 34 + Math.cos(a) * r * 1.6, 20, ' scale(.4)'), opacity: 0 }], 560, { delay: d, easing: 'ease-out', fill: 'forwards' }); });
  });
  act(liquid, [{ backgroundColor: '#54dcb8', offset: 0 }, { backgroundColor: '#54dcb8', offset: DROP[0] / BOOM }, { backgroundColor: COLOR[0], offset: DROP[0] / BOOM + .03 }, { backgroundColor: COLOR[0], offset: DROP[1] / BOOM }, { backgroundColor: COLOR[1], offset: DROP[1] / BOOM + .03 }, { backgroundColor: COLOR[1], offset: DROP[2] / BOOM }, { backgroundColor: '#ffd36b', offset: DROP[2] / BOOM + .04 }, { backgroundColor: '#ffffff', offset: 1 }], BOOM, { easing: 'linear' });

  // 釜がだんだん激しく震え、光が漏れる
  const pan = all('.cauldron')[0];
  act(pan, range(21, n => ({ transform: n === 20 ? 'none' : at((n % 2 ? 1 : -1) * n * .32, -(n % 3) * n * .12, ` rotate(${(n % 2 ? 1 : -1) * n * .06}deg)`) })), BOOM - DROP[2], { delay: DROP[2], easing: 'linear' });
  act(all('.rays')[0], [{ transform: 'scale(.05) rotate(0)', opacity: 0 }, { transform: 'scale(.4) rotate(40deg)', opacity: .7, offset: .5, easing: 'ease-in' }, { transform: 'scale(1.2) rotate(75deg)', opacity: 1, offset: .62, easing: 'ease-out' }, { transform: 'scale(1.5) rotate(150deg)', opacity: .9 }], 2100, { delay: DROP[2] + 100 });

  // 爆発。文字も瓶の中身も元素も、四方へ吹き飛ぶ
  act(box.querySelector('.flash')!, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 0 }], 620, { delay: BOOM - 30, easing: 'ease-out' });
  act(all('.beam')[0], [{ transform: 'scale(.2,0)', opacity: 1 }, { transform: 'scale(1.3,1.1)', opacity: 1, offset: .35 }, { transform: 'scale(1.5,1.2)', opacity: .8 }], 800, { delay: BOOM - 20, easing: OUT });
  act(stage, [0, 1, -1, .8, -.7, .5, -.3, 0].map((n, q) => ({ transform: at(n * 12, (q % 2 ? 1 : -1) * n * 9) })), 620, { delay: BOOM, easing: 'linear', fill: 'none' });
  all('.shock').forEach((e, n) => act(e, [{ transform: 'scale(.2,.06)', opacity: 1 }, { transform: `scale(${4 - n * .7},${1.7 - n * .3})`, opacity: 0 }], 900, { delay: BOOM + n * 100, easing: OUT, fill: 'forwards' }));
  all('.letter').forEach((e, n) => { const o = [115, 172, 223, 275][n], turn = (q: number, d: number, dx: number, dy: number) => `translate(${o + dx}px,${110 + dy}px) rotate(${d}deg) scale(${q}) translate(${-o}px,-110px)`; act(e, [{ transform: turn(1, 0, 0, 0), opacity: 1 }, { transform: turn(1.7, (n - 1.5) * 90, (n - 1.5) * 120, -60 - n % 2 * 70), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: turn(2.6, (n - 1.5) * 200, (n - 1.5) * 330, -260), opacity: 0 }], 950, { delay: BOOM, easing: OUT }); });
  all('.flung').forEach((e, n) => { const a = Math.PI * (1.06 + n / (FLUNG - 1) * .88), r = 250 + n * 97 % 190; act(e, [{ transform: 'scale(.2)', opacity: 0 }, { opacity: 1, offset: .02 }, { transform: at(Math.cos(a) * r * .8, Math.sin(a) * r, ` rotate(${n * 80 - 300}deg) scale(1.2)`), opacity: 1, offset: .6, easing: 'ease-in' }, { transform: at(Math.cos(a) * r * 1.3, Math.sin(a) * r + 130, ` rotate(${n * 120 - 460}deg) scale(1.7)`), opacity: 1 }], 1250, { delay: BOOM + n * 14, easing: OUT }); });

  // 色つきの煙が釜から湧いて、画面を埋める
  const S = Math.max(innerWidth, innerHeight) * .44, cols = Math.ceil(innerWidth / (S * .5)) + 1, rows = Math.ceil(innerHeight / (S * .5)) + 1, r = stage.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + RIM / H * r.height;
  $('omen').innerHTML = '<div class="haze"></div>' + range(cols * rows, n => `<svg class="smoke" width="${S}" height="${S}" viewBox="-70 -70 140 140" style="margin:${-S / 2}px">${line(puff(0, 0, 58, 50, 9), CLOUDS[(n * 7 + Math.floor(n / cols)) % 4], 1.6)}${ink('M-30 8Q-22-18 0-14 16-8 8 4 0 10-4 2M14 26Q34 24 34 6', 2, '#5b4a68', .45)}</svg>`).join('');
  act($('omen').firstElementChild!, { opacity: [0, 1] }, 250, { delay: BOOM + 760 });
  puffs(cols, rows).forEach(({ e, x, y, d }, n) => act(e, [{ transform: `translate(${x0}px,${y0}px) scale(0) rotate(-60deg)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${1.05 + n % 3 * .12}) rotate(${n * 47 % 40 - 20}deg)`, opacity: 1 }], 800, { delay: BOOM + 180 + d * 380, easing: OUT }));
  await wait(BOOM + 1050);
}
let grid = { cols: 1, rows: 1 };
// 煙の一つずつの行き先と、画面の中央からの遠さ
function puffs(cols: number, rows: number) {
  grid = { cols, rows };
  return [...$('omen').querySelectorAll('.smoke')].map((e, n) => {
    const x = (n % cols + (Math.floor(n / cols) % 2 ? .25 : -.05)) / (cols - 1) * innerWidth, y = Math.floor(n / cols) / (rows - 1) * innerHeight;
    return { e, x, y, d: Math.min(1, Math.hypot(x / innerWidth - .5, y / innerHeight - .5) / .7) };
  });
}
// 煙が、中央から外へ晴れていく
export function clear() {
  const haze = $('omen').querySelector('.haze');
  if (haze) act(haze, { opacity: [1, 0] }, 500);
  puffs(grid.cols, grid.rows).forEach(({ e, x, y, d }, n) => act(e, [{ transform: `translate(${x}px,${y}px) scale(${1.05 + n % 3 * .12}) rotate(${n * 47 % 40 - 20}deg)`, opacity: 1 }, { opacity: 1, offset: .35 }, { transform: `translate(${x + (x - innerWidth / 2) * .9}px,${y + (y - innerHeight / 2) * .7 - 40}px) scale(.7) rotate(${n * 47 % 40 + 30}deg)`, opacity: 0 }], 1150, { delay: 60 + d * 700, easing: 'ease-in' }));
}
