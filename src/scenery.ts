// 絵地図に置くもの。どれも足もとの中央が原点
import { C, INK, curve, flat, fuse, ink, oval, path, pick, puff, put, range, rnd, seg, side, solid, spikes, spine, tex, tube, type P } from './ink.ts';

// ---- 地面 ----
export const shadow = (w: number) => tex(oval(0, 0, w, w * .16), 'cross', .75);
export const grass = (n: number, x0: number, x1: number, y0: number, y1: number, c = INK, o = .6) =>
  ink(range(n, () => { const x = rnd(x0, x1), y = rnd(y0, y1); return `M${x.toFixed(1)} ${y.toFixed(1)}l-1.6-4m1.6 4l.3-5.4m-.3 5.4l2.3-3.8`; }).join(''), .7, c, o);
export const flowers = (n: number, x0: number, x1: number, y0: number, y1: number) => range(n, () => {
  const x = rnd(x0, x1), y = rnd(y0, y1);
  return ink(`M${x} ${y}v5m0-1l2-2`, .6) + path(oval(x, y, 1.7), pick([C.red, C.gold, C.cream, C.blue]), .5);
}).join('');
export function hill(x0: number, x1: number, y: number, up: number, base: number, f: string, furrow: 0 | 1 | 2 = 0): string {
  const top = range(9, (k): P => [x0 + (x1 - x0) * k / 8, y - Math.sin(k / 8 * Math.PI) * up + rnd(-1.5, 1.5)]);
  const d = curve(top) + `L${x1} ${base}H${x0}Z`;
  const line = range(furrow ? 12 : 5, k => {
    const u = (k + .5) / (furrow ? 12 : 5), x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI) * up;
    return furrow === 1 ? curve([[x, yy + 3], [x + (u - .5) * 26, yy + 22], [x + (u - .5) * 66, yy + 60]])
      : furrow === 2 ? curve([[x0, y + 6 + k * 6], [(x0 + x1) / 2, y - up * 1.3 + 8 + k * 7], [x1, y + 6 + k * 6]])
      : curve([[x, yy + 4], [x + 7, yy + 10], [x + 9, yy + 19]]);
  }).join('');
  return path(d, f, 1.1) + ink(line, .6, INK, .5) + tex(d, 'grain', .5);
}
export const rock = (w: number, h: number) => {
  const p: P[] = [[-w / 2, 0], [-w * .42, -h * .6], [-w * .12, -h], [w * .22, -h * .86], [w * .46, -h * .4], [w / 2, 0]];
  return path(seg(p, true, 1.4), C.stone, 1) + tex(seg([p[2], p[3], p[4], p[5], [w * .04, 0], [w * .02, -h * .5]], true, 1), 'hatch', .9) + ink(seg([p[2], [w * .02, -h * .5], [w * .04, 0]], false), .7);
};

// ---- 木 ----
export function oak(f = C.green, s = 1): string {
  const w = 21 * s, h = 19 * s, y = -36 * s;
  const lobes = [puff(-w * .5, y + 6, w * .62, h * .62, 8), puff(w * .5, y + 7, w * .6, h * .6, 8), puff(0, y - 5, w * .78, h * .8, 10)];
  const leaves = range(30, () => { const t = rnd(0, 6.28), r = Math.sqrt(rnd()) * .92; return `M${(Math.cos(t) * w * r * 1.02).toFixed(1)} ${(y + Math.sin(t) * h * r).toFixed(1)}q1.6 2.6 3.4 .2`; }).join('');
  return shadow(w * .9) + path(`M-3 0Q-1.6-10-4-20H4Q2-9 4.4 0Q0-2-3 0Z`, C.wood, 1) + ink('M-1-2V-16M1.6-3V-13M-2-14l-5-7M2-15l6-7', .7)
    + fuse(lobes, f, 2) + tex(puff(w * .34, y + 5, w * .66, h * .78, 9), 'hatch', .85) + ink(leaves, .75) + ink(puff(-w * .3, y - 6, w * .3, h * .28, 5), .6, INK, .5);
}
export function pine(f = C.greenDark, h = 58): string {
  const tiers = range(5, k => { const y = -8 - k * h * .17, w = h * .27 * (1 - k * .17); return seg([[0, y - h * .27], [w * .45, y - h * .1], [w, y + 2], [w * .55, y - 1], [w * .2, y + 3], [-w * .2, y - 1], [-w * .6, y + 3], [-w, y + 1], [-w * .5, y - h * .1]], true, .9); });
  const strokes = range(26, () => { const u = rnd(), w = h * .24 * (1 - u * .86), x = rnd(-.2, .95) * w; return `M${x.toFixed(1)} ${(-10 - u * h * .85).toFixed(1)}l${(x * .16 + .6).toFixed(1)} 4.4`; }).join('');
  return shadow(h * .24) + path(seg([[-2, 0], [-1.6, -12], [1.6, -12], [2.2, 0]]), C.woodDark, .9) + tiers.map(d => path(d, f, 1)).join('') + ink(strokes, .8);
}
export const bush = (f = C.green) => fuse([puff(-7, -5, 8, 6, 7), puff(6, -5, 8, 6, 7), puff(0, -9, 8, 6, 7)], f, 1.8) + ink('M-9-4q1.5 2 3 0M-2-9q1.5 2 3 0M5-5q1.5 2 3 0M1-3q1.5 2 3 0M8-8q1.5 2 3 0', .7);

// ---- 建物 ----
const win = (x: number, y: number, w = 5, h = 7, arch = false) => {
  const d = arch ? `M${x - w / 2} ${y}V${y - h + w / 2}Q${x - w / 2} ${y - h} ${x} ${y - h - 1.5}Q${x + w / 2} ${y - h} ${x + w / 2} ${y - h + w / 2}V${y}Z` : seg([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], true, .2);
  return path(d, '#3a2a1e', .8) + ink(`M${x} ${y}V${y - h}M${x - w / 2} ${y - h * .5}H${x + w / 2}`, .6, C.gold);
};
export const smoke = ink(curve([[0, 0], [-4, -8], [3, -15], [-3, -24], [5, -32]]) + curve([[3, -2], [0, -9], [7, -17], [2, -25], [10, -31]]), .8, INK, .5);
interface House { w?: number; h?: number; d?: number; roof?: string; wall?: string; style?: 'timber' | 'stone'; thatch?: boolean; smoke?: boolean }
export function house({ w = 26, h = 20, d = 26, roof = C.red, wall = C.cream, style = 'timber', thatch = false, smoke: sm = false }: House = {}): string {
  const g = w * .72, e = d * .2, a = w / 2;
  const front: P[] = [[-a, 0], [-a, -h], [0, -h - g], [a, -h], [a, 0]], flank: P[] = [[a, 0], [a, -h], [a + d, -h - e], [a + d, -e]];
  const top: P[] = [[-1, -h - g - 2], [d - 1, -h - g - e - 2], [a + d + 3, -h - e + 3], [a + 3, -h + 3]];
  const beams = style === 'timber' ? seg([[-a, -h], [a, -h]], false, .3) + seg([[-a, -h * .5], [a, -h * .5]], false, .3) + seg([[-a * .5, -h - g * .5], [a * .5, -h - g * .5]], false, .3) + seg([[0, -h], [0, -h - g + 2]], false, .2)
    + seg([[-a, -h * .5], [-a * .4, -h]], false, .3) + seg([[a, -h * .5], [a * .4, -h]], false, .3) + range(4, k => seg([[a + d * (k + .5) / 4, -e * (k + .5) / 4], [a + d * (k + .5) / 4, -h - e * (k + .5) / 4]], false, .2)).join('') + seg([[a, -h * .5], [a + d, -h * .5 - e]], false, .3) : '';
  const F = seg(front), S = seg(flank), T = seg(top);
  return tex(seg([[-a, 1], [a + d, -e + 1], [a + d + 9, -e + 5], [a + 4, 6]]), 'cross', .7)
    + (sm ? put(d * .62, -h - g - e - 9, .8, smoke) : '') + solid(seg([[d * .5, -h - g * .5], [d * .5, -h - g - e - 9], [d * .5 + 6, -h - g - e - 10], [d * .5 + 6, -h - g * .5]]), C.stoneDark, 'brick', .7, .9)
    + path(S, wall) + (style === 'stone' ? tex(S, 'brick', .7) : '') + tex(S, 'hatch', .75) + path(F, wall) + (style === 'stone' ? tex(F, 'brick', .5) : '') + (beams && ink(beams, 1.7, C.woodDark))
    + win(-a * .5, -h * .56, w * .17, h * .3) + win(a * .5, -h * .56, w * .17, h * .3) + win(a + d * .5, -h * .3 - e * .5, d * .16, h * .34)
    + path(`M${-w * .1} 0V${-h * .34}Q0 ${-h * .52} ${w * .1} ${-h * .34}V0Z`, C.woodDark, .8)
    + solid(T, roof, thatch ? 'thatch' : 'tile', .85, 1.1) + ink(seg([[-a - 3, -h + 4], [0, -h - g - 2], [a + 3, -h + 4]], false, .3), 2.6) + ink(seg([[-a - 3, -h + 4], [0, -h - g - 2], [a + 3, -h + 4]], false, .3), 1.1, roof);
}
export const flag = (x: number, y: number, f = C.red) => ink(`M${x} ${y}v-13`, 1) + path(`M${x} ${y - 13}q5-3 9 0t8-1l-4 4 4 3q-5 2-9 0t-8 1Z`, f, .8);
export function tower(w: number, h: number, f = C.stone, roof = C.blue, cone = 1.5): string {
  const a = w / 2, B = seg([[-a, 0], [-a, -h], [a, -h], [a, 0]]);
  return tex(seg([[-a, 1], [a, 1], [a + h * .2, 6], [a, 6]]), 'cross', .7) + path(B, f) + tex(B, 'brick', .75) + tex(seg([[a * .1, 0], [a * .1, -h], [a, -h], [a, 0]], true, .2), 'hatch', .9)
    + win(-a * .1, -h * .3, w * .2, h * .13, true) + win(-a * .1, -h * .68, w * .2, h * .13, true)
    + path(seg([[-a - 2.5, -h], [-a - 2.5, -h - 4], [a + 2.5, -h - 4], [a + 2.5, -h]]), f, .9) + ink(range(5, k => `M${-a + k * w / 4} ${-h}v3.4`).join(''), 1.2)
    + solid(seg([[-a - 4, -h - 3], [0, -h - w * cone - 4], [a + 4, -h - 3]]), roof, 'tile', .85, 1.1) + tex(seg([[1, -h - 3], [0, -h - w * cone - 4], [a + 4, -h - 3]], true, .2), 'hatch', .8);
}
// 大聖堂。双塔と薔薇窓、控え壁の並ぶ身廊
export function cathedral(): string {
  const spire = (x: number, h: number) => put(x, 0, 1, path(seg([[-14, 0], [-14, -h], [14, -h], [14, 0]]), C.cream) + tex(seg([[-14, 0], [-14, -h], [14, -h], [14, 0]]), 'brick', .55) + tex(seg([[4, 0], [4, -h], [14, -h], [14, 0]], true, .1), 'hatch', .9)
    + ink(`M-14 ${-h * .36}H14M-14 ${-h * .39}H14M-14 ${-h * .68}H14M-14 ${-h * .71}H14M-10 0V${-h}M10 0V${-h}`, .8)
    + win(-4, -h * .76, 5, 19, true) + win(4, -h * .76, 5, 19, true) + win(-4, -h * .43, 4.6, 15, true) + win(4, -h * .43, 4.6, 15, true)
    + solid(seg([[-15, -h], [0, -h - 58], [15, -h]]), C.blue, 'tile', .8, 1.2) + tex(seg([[2, -h], [0, -h - 58], [15, -h]], true, .1), 'hatch', .9)
    + ink(range(7, k => `M${-15 + k * 2.05} ${-h - k * 8}l-3.2-2.4M${15 - k * 2.05} ${-h - k * 8}l3.2-2.4`).join(''), 1.4)
    + [-14, 14].map(a => path(seg([[a - 3, -h], [a, -h - 17], [a + 3, -h]], true, .2), C.cream, .9)).join('') + ink(`M0 ${-h - 57}v-11M-3.6 ${-h - 64}h7.2`, 1.5));
  const nave: P[] = [[40, 0], [40, -58], [128, -70], [128, -10]];
  const rose = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => { const t = k * Math.PI / 6; return path(oval(Math.cos(t) * 8, -72 + Math.sin(t) * 8, 2.2), k % 2 ? C.blue : C.red, .6) + ink(`M0-72L${(Math.cos(t + .26) * 12).toFixed(1)} ${(-72 + Math.sin(t + .26) * 12).toFixed(1)}`, .6); }).join('');
  return tex(seg([[-44, 1], [40, 1], [128, -9], [150, 0], [60, 14]]), 'cross', .75)
    + solid(seg(nave), C.cream, 'brick', .5) + tex(seg(nave), 'hatch', .7) + solid(seg([[0, -118], [96, -124], [130, -68], [36, -56]]), C.blueDark, 'tile', .8, 1.2)
    + range(4, k => { const x = 54 + k * 22, y = -(x - 40) * .11; return path(seg([[x - 3, y], [x - 3, y - 48], [x, y - 62], [x + 3, y - 48], [x + 3, y]], true, .3), C.cream, .9) + tex(seg([[x, y], [x, y - 50], [x + 3, y - 48], [x + 3, y]], true, .1), 'hatch') + ink(`M${x + 1} ${y - 46}q-3-12-12-14`, 1.6) + (k < 3 ? win(x + 11, y - 14, 7, 26, true) : ''); }).join('')
    + path(seg([[-22, 0], [-22, -92], [0, -124], [22, -92], [22, 0]]), C.cream, 1.1) + tex(seg([[-22, 0], [-22, -92], [0, -124], [22, -92], [22, 0]]), 'brick', .4) + ink('M-22-92H22M-22-52H22M-22-55H22', .9)
    + range(9, k => path(`M${-20 + k * 4.5} -43v-7q2-3 3.6 0v7Z`, '#5b4630', .5)).join('')
    + path(oval(0, -72, 14), C.goldLight, 1.4) + path(oval(0, -72, 11.6), '#3a2a1e', .7) + rose + path(oval(0, -72, 3), C.gold, .7)
    + [13, 10, 7].map((a, k) => path(`M${-a} 0V-22Q${-a} ${-34 + k * 2} 0 ${-42 + k * 4}Q${a} ${-34 + k * 2} ${a} -22V0Z`, k === 2 ? C.woodDark : C.stone, .9)).join('') + ink('M0 0V-31', .9)
    + spire(-31, 116) + spire(31, 116);
}
export function chapel(): string {
  const n: P[] = [[10, 0], [10, -20], [46, -27], [46, -7]];
  return solid(seg(n), C.cream, 'brick', .5) + tex(seg(n), 'hatch', .7) + win(22, -5, 4, 10, true) + win(34, -7, 4, 10, true) + solid(seg([[0, -37], [38, -44], [49, -25], [12, -18]]), C.red, 'tile', .85, 1.1)
    + path(seg([[-12, 0], [-12, -20], [0, -38], [12, -20], [12, 0]]), C.cream) + tex(seg([[-12, 0], [-12, -20], [0, -38], [12, -20], [12, 0]]), 'brick', .4) + path(oval(0, -23, 3.4), C.blue, .8) + path('M-4 0V-9Q0-15 4-9V0Z', C.woodDark, .9)
    + put(0, -33, 1, path(seg([[-5, 0], [-5, -13], [5, -13], [5, 0]]), C.cream) + win(0, -2, 4, 8, true) + solid(seg([[-7, -13], [0, -30], [7, -13]]), C.blue, 'tile', .8) + ink('M0-30v-8M-2.6-35h5.2', 1.2));
}
export const millBody = shadow(24) + path(seg([[-15, 0], [-10, -52], [10, -52], [15, 0]]), C.cream) + tex(seg([[-15, 0], [-10, -52], [10, -52], [15, 0]]), 'plank', .7) + tex(seg([[2, 0], [2, -52], [10, -52], [15, 0]], true, .2), 'hatch', .9)
  + solid(`M-12-50Q-11-70 1-72Q13-69 12-50Z`, C.red, 'tile', .8, 1.1) + win(-3, -32, 5, 7) + path('M-5 0V-12Q0-17 5-12V0Z', C.woodDark, .9) + ink('M-15-24H15M-13.4-36H13', .8);
export const millSails = range(4, k => put(0, 0, 1, ink('M0 0V-46', 2) + path(seg([[1, -9], [1, -45], [12, -45], [12, -9]]), C.cream, .9) + ink(range(8, i => `M1 ${-9 - i * 4.6}H12`).join('') + 'M6.5-9V-45', .7), false, k * 90 + 12)).join('') + path(oval(0, 0, 3.4), C.woodDark, 1);
export const well = shadow(12) + solid('M-10 0V-10H10V0Q0 4-10 0Z', C.stone, 'brick') + path(oval(0, -10, 10, 3), '#3a2a1e', 1) + ink('M-9-10V-28M9-10V-28M-9-22H9M0-22V-13', 1.6) + solid(seg([[-13, -26], [0, -36], [13, -26]]), C.wood, 'plank', .8);
export const stall = (f: string) => shadow(15) + ink('M-14 0V-20M14 0V-20', 1.4) + path(seg([[-13, -8], [13, -8], [13, 0], [-13, 0]]), C.wood) + tex(seg([[-13, -8], [13, -8], [13, 0], [-13, 0]]), 'plank') + range(6, k => path(oval(-10 + k * 4, -9.5, 2.1), pick([C.red, C.gold, C.olive]), .6)).join('')
  + range(6, k => path(`M${-16.5 + k * 5.5} -18l${2 + k * .3}-9h4.4l${1.6 - k * .2} 9q-2.7 4-5.5 0Z`, k % 2 ? C.cream : f, .8)).join('');
export const hay = shadow(11) + solid('M-11 0Q-12-10-5-18Q0-23 5-18Q12-10 11 0Q0 3-11 0Z', C.ochre, 'thatch', .9);
export const sheaf = path('M-4 0Q-1-6-6-14Q0-18 6-14Q1-6 4 0Z', C.gold, .8) + ink('M-3-7H3M-2 0-4-13M0 0V-15M2 0l2-13', .7);

// ---- 山 ----
export function peak(w: number, h: number, f = C.stone, snow = false): string {
  const tip: P = [rnd(-w * .08, w * .08), -h], L = range(5, (k): P => [-w / 2 + (tip[0] + w / 2) * (k / 5) + rnd(-2, 2), -h * (k / 5) ** 1.15 + rnd(-3, 2)]), Rr = range(5, (k): P => [w / 2 - (w / 2 - tip[0]) * (k / 5) + rnd(-2, 2), -h * (k / 5) ** 1.15 + rnd(-3, 2)]);
  const ridge: P[] = [tip, [tip[0] + w * .03, -h * .8], [tip[0] - w * .03, -h * .6], [tip[0] + w * .07, -h * .38], [tip[0] + w * .02, -h * .16], [tip[0] + w * .08, 0]];
  const dark = seg([...ridge, ...Rr], true, .3);
  const lines = (n: number, s: number) => range(n, k => { const u = (k + .5) / n, y = -h * (1 - u * .92), x = tip[0] + s * (w / 2) * u * rnd(.25, .9); return `M${x.toFixed(1)} ${y.toFixed(1)}l${(s * w * .035).toFixed(1)} ${(h * rnd(.07, .16)).toFixed(1)}l${(s * rnd(-1, 3)).toFixed(1)} ${(h * .05).toFixed(1)}`; }).join('');
  return path(seg([...L, tip, ...Rr.slice().reverse()], true, .2), f, 1.3) + flat(dark, C.stoneDark, .65) + tex(dark, 'hatch', 1) + tex(dark, 'cross', .35)
    + (snow ? path(seg([tip, [tip[0] + w * .11, -h * .76], [tip[0] + w * .05, -h * .72], [tip[0] + w * .02, -h * .64], [tip[0] - w * .04, -h * .75], [tip[0] - w * .12, -h * .72]], true, .6), C.cream, .9) : '')
    + ink(seg(ridge, false, .3), 1.1) + ink(lines(16, -1), .75) + ink(lines(10, 1), .8);
}

// ---- 生き物 ----
interface Beast { f?: string; neck?: P; head?: P; legs?: number; body?: number; mane?: string }
function beast({ f = C.wood, neck = [23, -46], head = [33, -43], legs = 24, body = 8, mane }: Beast): string {
  const leg = (x: number, b: number) => tube([[x, -legs - 3], [x + b * .2, -legs * .72], [x + b, -legs * .46], [x + b * .5, -3], [x + b * .5 + 2.6, 0]], [5.2, 3.2, 1.7, 1.4, 1.9], 12);
  return shadow(24) + fuse([leg(-12, -3), leg(12, 3)], '#6b4d33', 1.8) + (mane ? ink(range(7, k => `M${-19 - k * .7} ${-legs - 8 + k * .6}q-9 4-7 ${15 + k}`).join(''), 1.3, mane) : '')
    + fuse([oval(-13, -legs - 6, body * 1.05, body * .95), oval(13, -legs - 7, body, body * 1.05), tube([[-14, -legs - 6], [0, -legs - 7], [14, -legs - 7]], [body * .9, body * .72, body * .9]), tube([[12, -legs - 9], [18, -legs - 15], neck], [body * .9, 5.4, 3.6], 12), tube([[neck[0] - 2, neck[1]], head], [4.2, 2.3], 8), leg(-16, -4), leg(16, 2)], f, 2)
    + tex(tube([[-20, -legs - 2.5], [0, -legs - 1.5], [15, -legs - 3]], [2.6, 2, 2.6]), 'hatch', 1) + ink(`M${neck[0] + 3} ${neck[1] + .6}h1.4M${head[0] - .4} ${head[1] + 1.6}l-3-.3M-16-2h2M16-2h2`, 1.3) + ink(`M${neck[0] - 3} ${neck[1] - 3}l-2-6 4 4.4`, 1.1);
}
export const stag = beast({ f: '#9a6a3e' }) + put(0, -3, 1, ink('M21-47Q17-58 9-64M18-55q-8 0-11-4M14-60q-1-6 1-9M24-47Q27-58 36-63M27-55q8 1 11-3M31-60q0-6-2-9', 1.9, INK) + ink('M21-47Q17-58 9-64M18-55q-8 0-11-4M14-60q-1-6 1-9M24-47Q27-58 36-63M27-55q8 1 11-3M31-60q0-6-2-9', .8, C.gold)) + ink('M-20-33q-5 0-6 4', 2.4, '#e6d7b0');
export const unicorn = beast({ f: C.bone, mane: C.stoneDark }) + ink(range(7, k => `M${21 - k * 1.6} ${-45 + k * 2.6}q-7 1-9 8`).join(''), 1.2, C.stoneDark) + put(0, -3, 1, path('M26-46 42-68 29-44Z', C.gold, .9) + ink('M28.6-50l3.6 1M31.6-54l3 1M34.6-58l2.4 1', .6));
export const boar = shadow(17) + fuse([tube([[-14, -13], [0, -14], [13, -11], [23, -7]], [6, 8.4, 7, 2.6]), tube([[-10, -9], [-11, 0]], [3, 1.6], 5), tube([[8, -8], [8, 0]], [3, 1.6], 5)], '#5d4534', 2, 'hatch') + ink('M-14-20l-2-4M-9-21.6l-1-4M-4-22.4v-4M1-22.5l1-4M6-21l2-4M11-18l3-3M-20-14q-4-1-4 3', 1.1) + path('M19-5q3-1 3-5q3 4-1 7Z', C.bone, .6) + ink('M13-13h1.4', 1.6);
export const sheep = (f = C.bone) => ink('M-5-4V0M-1-4V0M4-4V0M7-4V0', 1.5) + path(puff(1, -8, 9, 6, 9), f, 1) + ink('M-4-9q1.5 2 3 0M1-6q1.5 2 3 0M3-10q1.5 2 3 0', .7) + path(oval(-9, -10, 3.2, 2.5), '#5d4534', .9);
export const birds = (n: number) => ink(range(n, k => { const x = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 11, y = Math.ceil(k / 2) * 5 + rnd(-2, 2); return `M${x - 5} ${y - 2.5}q3-2.5 5 1q2-3.5 5-1`; }).join(''), 1.4);

// 竜。鱗のある胴、骨の通った翼、金貨の山
export function dragon(): string {
  const body: P[] = [[-92, -6], [-104, -22], [-84, -38], [-52, -22], [-18, -22], [16, -40], [34, -70], [24, -96], [40, -112], [58, -106]], w = [1.6, 4, 7, 12, 17, 15, 10, 8, 7.5, 6.5];
  const wing = (s: string) => {
    const root: P = [2, -44], wrist: P = [-22, -108], tips: P[] = [[-92, -118], [-94, -84], [-76, -56], [-46, -40]];
    const d = `M${root}L${wrist}` + tips.map((t, k) => { const a = k ? tips[k - 1] : wrist; return `Q${(a[0] + t[0]) / 2 + (k ? 12 : -6)} ${(a[1] + t[1]) / 2 + (k ? 2 : -9)} ${t}`; }).join('') + `Q-24-36 ${root}Z`;
    return path(d, s, 1.4) + tex(d, 'hatch', .7) + ink(tips.map(t => `M${wrist}Q${(wrist[0] + t[0]) / 2 - 4} ${(wrist[1] + t[1]) / 2 - 5} ${t}`).join(''), 1.6) + ink(tube([root, [-6, -80], wrist], [3.2, 2.4, 1.6], 8), 1.2) + path(`M${wrist}l-3-11 7 8Z`, C.bone, .9);
  };
  const leg = (x: number, y: number) => fuse([tube([[x, y], [x + 11, y + 15], [x + 3, -4]], [8, 5, 3], 10), tube([[x + 1, -3], [x + 14, -1.5]], [3, 1.7], 5)], C.green, 2, 'scale') + ink(`M${x + 11}-2l5 2M${x + 9}-.500l4 2.5`, 1.5);
  const coins = range(70, () => { const t = rnd(-1, 1), y = -rnd() * (1 - t * t) * 22 + 6; return path(oval(t * 118, y, 4, 2.3), pick([C.gold, C.goldLight, C.ochre]), .6); }).join('');
  return tex(oval(0, 6, 128, 12), 'cross', .8) + put(26, 4, .86, wing(C.redDark)) + path(curve([[-122, 9], [-70, -12], [0, -18], [70, -12], [122, 9]]) + 'Z', C.ochre, 1.1) + coins
    + path(spikes(body, w, 30, 7, .08, .93), C.red, 1) + fuse([tube(body, w, 60)], C.green, 2.2, 'scale') + tex(tube(body.map(([x, y], k): P => [x + w[k] * .2, y + w[k] * .5]), w.map(a => a * .5), 50), 'hatch', .9)
    + ink(spine(body.slice(3), 26).map(a => { const p = side(a, -11 + a.u * 6); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}l${(a.t[1] * 5).toFixed(1)} ${(-a.t[0] * 5).toFixed(1)}`; }).join(''), 1.1)
    + leg(-44, -24) + leg(8, -30) + wing(C.red)
    + path('M46-117Q58-125 70-116L90-110Q95-106 90-103L74-102 88-96Q86-91 76-92L58-95Q46-98 44-106Z', C.green, 1.4) + tex('M46-117Q58-125 70-116L74-102 58-95Q46-98 44-106Z', 'scale', .8) + path('M50-119Q40-130 28-130Q38-124 45-113ZM58-121Q54-133 44-138Q50-129 52-119Z', C.bone, 1)
    + path('M75-102l1.5 4 2-4ZM80-103l1.5 4 2-4ZM85-103l1.2 3.6 1.8-4ZM78-92l1-4 2 3.6Z', C.cream, .7) + path(oval(64, -112, 3.2, 2.6), C.gold, 1) + ink('M64-114v4M60-117l8 1.5M88-108h1.5', 1.2)
    + path('M92-99Q104-106 116-100 108-99 112-94 122-95 130-88 118-90 114-86 104-84 98-91Z', C.red, 1) + path('M94-98Q104-101 110-97 104-95 106-91 100-91 96-94Z', C.gold, .7);
}
// 海蛇。波間に胴の輪が見える
export function serpent(): string {
  const loop = (x: number, r: number, w: number) => { const p = range(9, (k): P => [x - Math.cos(k / 8 * Math.PI) * r, -Math.sin(k / 8 * Math.PI) * r * 1.25 + 4]); return path(spikes(p, [w * .8, w, w * .8], 12, 6), C.red, 1) + fuse([tube(p, [w * .8, w, w * .8])], C.green, 2.2, 'scale') + tex(tube(p.map(([a, b]): P => [a, b + w * .45]), [w * .3, w * .45, w * .3]), 'hatch', .9); };
  const neck: P[] = [[38, 6], [36, -22], [46, -48], [36, -70], [48, -86], [62, -82]], w = [10, 9, 8, 7, 7, 6];
  return loop(-78, 14, 5) + loop(-40, 19, 7.5) + loop(4, 22, 9) + path(spikes(neck, w, 18, 8, 0, .9), C.red, 1) + fuse([tube(neck, w, 40)], C.green, 2.2, 'scale')
    + path('M52-93Q64-100 76-90L96-86Q100-80 92-79L78-78 92-71Q86-67 78-68L62-72Q50-78 52-93Z', C.green, 1.4) + tex('M52-93Q64-100 76-90L78-78 62-72Q50-78 52-93Z', 'scale', .8) + path('M56-95Q52-108 42-112 47-101 50-90Z', C.red, 1) + path(oval(69, -87, 3.2, 2.8), C.gold, 1) + ink('M69-89v4M64-92l8 1', 1.2) + ink('M92-76q9 0 12 5l4-3m-4 3l2 4', 1.4, C.red) + path('M80-78l1.5 4 2-4ZM86-79l1.5 4 2-4Z', C.cream, .6);
}
export function whale(): string {
  const d = 'M-66-6Q-74-40-34-48Q10-54 40-26Q56-14 70-22Q80-42 96-44Q90-30 96-20Q82-14 74-12Q50 4 20 6H-50Z';
  return path(d, C.blue, 1.5) + tex(d, 'hatch', .8) + flat('M-66-6Q-60-16-30-14T30-4L20 6H-50Z', C.bone, .9) + ink(range(9, k => `M${-58 + k * 8} ${-9 + k * .6}q3 7 9 14`).join(''), .9) + ink('M-66-9Q-46-22-26-14', 1.5) + path('M-10-8Q-2 14-20 20-24 6-22-8Z', C.blueDark, 1.2)
    + path(oval(-40, -26, 4.6, 3.6), C.gold, 1.1) + path(oval(-40, -26, 1.6), INK, 0) + ink('M-47-31q7-4 13 0', 1.3) + ink('M-24-49q-2-14-14-15M-22-49q0-17 0-21M-20-49q2-14 14-15M-38-64q-5 0-5 5M-6-64q5 0 5 5', 1.5, C.blueDark);
}
// 帆船
export function ship(): string {
  const hull = 'M-58-22Q-52 2-36 8H36Q54 0 62-26L40-17H-38Z', sail = 'M-34-92Q-22-88 0-88T36-93Q46-66 34-36Q16-44 0-42T-32-36Q-22-64-34-92Z';
  const castle = (x: number, y: number, w: number) => solid(seg([[x, y], [x - 2, y - 13], [x + w + 2, y - 13], [x + w, y]]), C.wood, 'plank', .8) + path(range(4, k => `M${x - 2 + k * (w + 4) / 4} ${y - 13}v-5h${(w + 4) / 7}v5Z`).join(''), C.ochre, .8);
  return ink('M0-10V-118', 4) + ink('M0-10V-118', 2, C.wood) + ink('M-36-20 0-108 40-20M-26-18 0-108 28-18M-14-18 0-108 14-18' + range(5, k => `M${-30 + k * 5} ${-34 - k * 13}H${32 - k * 5}`).join(''), .6)
    + path(sail, C.cream, 1.4) + flat('M-7-88.5Q0-88 7-88.5Q10-64 7-42.5Q0-42-7-42.5Q-3-66-7-88.5ZM-29-73Q0-68 41-74L41.5-62Q0-56-26-61Z', C.red, .92) + tex('M10-90Q24-90 36-93Q46-66 34-36Q22-40 12-42Q20-66 10-90Z', 'hatch', .8) + ink('M-37-93Q0-88 39-95', 3) + ink('M-37-93Q0-88 39-95', 1.3, C.wood) + ink('M-20-90Q-10-66-20-39M20-91Q30-66 20-40', .6)
    + solid('M-6-106-4-116H6L8-106Z', C.wood, 'plank') + path('M1-119q12-7 22 0t20-2l-7 6 7 6q-12 3-22 0t-20 2Z', C.red, 1)
    + castle(-56, -22, 24) + castle(36, -23, 24) + solid(hull, C.wood, 'plank', .9, 1.5) + tex('M-44-6Q-40 4-36 8H36Q46 4 52-6Q0 4-44-6Z', 'hatch', .9) + ink('M-52-11Q0 1 56-14', 2) + range(6, k => path(oval(-32 + k * 13, -10 + Math.abs(k - 2.5) * .6, 3.6), k % 2 ? C.red : C.gold, 1) + ink(`M${-35.5 + k * 13}-10h7m-3.5-3.5v7`, .6)).join('');
}
export const fish = (f: string) => path('M-13 0Q-2-9 11-1L19-7Q17 0 19 7L11 1Q-2 9-13 0Z', f, 1) + tex('M-6-5Q4-6 11-1 4 6-6 5Z', 'scale', .8) + path(oval(-8, -1, 1.5), C.cream, .7) + ink('M-5-5q2 5 0 9M0-6q3-5 7-2', .8);
export const splash = ink('M-22 2q5-7 10 0t10 0 10 0 10 0M-16 6q5-6 10 0t10 0 10 0', 1.2, C.cream) + ink('M-24 0q5-7 10 0t10 0 10 0 12 0', .8);

// ---- 天と図 ----
export const rays = (n: number, r0: number, r1: number) => range(n, k => { const t = k / n * Math.PI * 2, w = Math.PI / n * .8, at = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  return k % 2 ? path(`M${at(t - w, r0)}Q${at(t - w * 1.8, (r0 + r1) / 2)} ${at(t, r1 * .94)}Q${at(t + w * .3, (r0 + r1) / 2)} ${at(t + w, r0)}Z`, C.red, .9) : path(`M${at(t - w, r0)}L${at(t, r1)}L${at(t + w, r0)}Z`, C.gold, .9) + ink(`M${at(t, r0)}L${at(t, r1 * .92)}`, .6); }).join('');
export const face = ink('M-15-8q6-5 11-1M4-9q6-4 11 1M-1-6Q-3 5-5 8Q-1 12 4 8M-9 17Q0 23 9 17M-7 17.5Q0 15 7 17.5', 1.5) + path('M-15-3q5-5 10 0q-5 4-10 0ZM5-3q5-5 10 0q-5 4-10 0Z', C.cream, 1) + path(oval(-10, -3, 1.5) + oval(10, -3, 1.5), INK, 0) + tex(oval(-14, 8, 5, 4) + oval(14, 8, 5, 4), 'hatch', .8);
export const sunFace = path(oval(0, 0, 33), C.gold, 1.6) + tex('M6-32A33 33 0 0 1 6 32Q30 0 6-32Z', 'hatch', .8) + ink(oval(0, 0, 29.5), .8) + put(0, 0, 1.2, face);
export const moon = path('M18-46A50 50 0 1 0 30 38A42 42 0 0 1 18-46Z', C.bone, 1.6) + tex('M18-46A50 50 0 0 0-26-36Q-52 20 30 38A42 42 0 0 1 18-46Z', 'hatch', .5) + ink('M-36-14q7-4 12 0M-27-10Q-16-2-12 4q-2 4-10 4M-18 16q-6 4-12 1', 1.7) + path('M-37-7q6-5 12 0q-6 4-12 0Z', C.cream, 1) + path(oval(-30, -7.5, 1.7), INK, 0) + ink('M-44 14q6 14 18 20M-46 6q3 14 12 22', .7);
export const star = (r: number, n = 8) => path(range(n * 2, k => { const t = k / n * Math.PI, a = k % 2 ? r * .36 : k % 4 ? r * .72 : r; return `${k ? 'L' : 'M'}${(Math.sin(t) * a).toFixed(1)} ${(-Math.cos(t) * a).toFixed(1)}`; }).join('') + 'Z', C.gold, .7);
export const cloud = (w = 1) => { const d = [puff(-20 * w, 0, 17 * w, 11, 7), puff(20 * w, 1, 18 * w, 11, 7), puff(0, -7, 21 * w, 14, 8)]; return fuse(d, C.cream, 2) + ink(`M${-24 * w} 2q4-8 11-4q5 4 1 8q-5 1-5-4M${8 * w}-8q6-7 12-1q3 6-3 8q-5 0-4-5M${22 * w} 4q4-6 9-2M${-8 * w}-14q5-5 10-1`, 1) + tex(oval(4, 7, 34 * w, 5), 'hatch', .7); };
export const compass = (r: number) => path(oval(0, 0, r), C.cream, 1.4) + ink(oval(0, 0, r * .9) + oval(0, 0, r * .56), .8) + ink(range(48, k => { const t = k * Math.PI / 24; return `M${(Math.cos(t) * r * .9).toFixed(1)} ${(Math.sin(t) * r * .9).toFixed(1)}L${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join(''), .7)
  + range(16, k => { const t = (k < 8 ? k * 45 + 22.5 : (k - 8) * 45), long = k < 8 ? .54 : (k - 8) % 2 ? .78 : 1.08; return `<g transform="rotate(${t})">` + path(`M0 0L${-r * .11} ${-r * .2}L0 ${-r * long}Z`, k < 8 ? C.gold : C.red, .8) + path(`M0 0L${r * .11} ${-r * .2}L0 ${-r * long}Z`, C.cream, .8) + '</g>'; }).join('') + path(oval(0, 0, r * .1), C.gold, 1) + path(`M0 ${-r * 1.08}q-6-5-3-9q3 1 3-6q0 7 3 6q3 4-3 9Z`, C.blue, .8);
export function armillary(): string {
  const ring = (a: number, b: number, t: number, f = C.gold) => `<g transform="rotate(${t})">` + ink(oval(0, 0, a, b), 4.6) + ink(oval(0, 0, a, b), 2.6, f) + ink(range(30, k => { const s = k * Math.PI / 15; return `M${(Math.cos(s) * (a - 1.5)).toFixed(1)} ${(Math.sin(s) * (b - 1.5)).toFixed(1)}L${(Math.cos(s) * (a + 1.5)).toFixed(1)} ${(Math.sin(s) * (b + 1.5)).toFixed(1)}`; }).join(''), .5) + '</g>';
  return shadow(26) + path('M-22 0Q-20-7-6-9L-4-24H4L6-9Q20-7 22 0Z', C.wood, 1.2) + tex('M0 0-0-24H4L6-9Q20-7 22 0Z', 'hatch') + `<g transform="translate(0 -62)">` + ink('M-20 42 20-42', 2.4) + ring(40, 40, 0) + ring(40, 13, -26, C.red) + ring(14, 40, -26) + ring(37, 24, 30, C.blue) + path(oval(0, 0, 8), C.blue, 1.2) + tex(oval(2, 1, 6), 'hatch') + ink('M-6-2q4-3 7 0t5 1', .8, C.green) + '</g>';
}
export function wind(): string {
  return fuse([puff(-20, -8, 15, 13, 7), puff(-24, 10, 14, 12, 7), puff(-6, -20, 15, 11, 7)], C.cream, 2) + path('M-16-16Q0-26 14-14Q18-8 16-4L24 0 17 4Q22 7 17 10 16 20 2 21-14 20-18 8Z', C.flesh, 1.4) + ink('M4-9q5-4 9 0M14 5q5 0 4 3', 1.3) + path(oval(8, -5, 1.9), INK, 0) + tex(oval(0, 8, 9, 7), 'hatch', .9) + ink('M26 2Q44-6 60-2T96-6M27 5Q46 4 64 8T104 6M26 8Q42 14 58 18T90 20', 1.3, C.cream) + ink('M-17-18q8-6 14-2M-19-10q6-6 12-4M-20 0q4-5 10-5', 1);
}
export const banner = (name: string) => path('M-58-4-74 2-64 9-74 17H-50V2ZM58-4 74 2 64 9 74 17H50V2Z', C.redDark, 1.2) + path('M-60-14Q-30-22 0-17T60-14V8Q30 0 0 5T-60 8Z', C.cream, 1.5) + ink('M-57-11Q-30-18.5 0-14T57-11M-57 5Q-30-2 0 2T57 5', .7, C.red)
  + `<text x="0" y="0" text-anchor="middle" font-family="'Kaisei Tokumin',serif" font-size="17" font-weight="800" letter-spacing="3" fill="${INK}">${name}</text>`;
