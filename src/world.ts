// 地図の景色。10問で1つの世界になり、下から順に登っていく。ゲームのルールとは関係しない。
// 絵は 400×960 の座標で描く。道は PATH の位置を通るので、大きなものは道の反対側に置く。
import { C, INK, curve, flat, ink, oval, path, pick, puff, put, range, reseed, rnd, stack, tex, type P } from './ink.ts';
import * as A from './scenery.ts';

export const PATH = [.5, .74, .8, .62, .36, .2, .22, .42, .66, .6];   // 世界の中の10問の横位置
export const HEIGHT = 960;
// 背の高いものが上の世界へ、地形のすそが下の世界へはみ出せるように、絵は少し大きく描いて重ねる
const UP = 170, DOWN = 60;

type Item = [x: number, y: number, s: number, art: string, flip?: boolean];
const GAP = HEIGHT / PATH.length;
const roadX = (y: number) => {
  const u = (HEIGHT - GAP / 2 - y) / GAP, k = Math.floor(u), f = u - k, at = (n: number) => PATH[(n + PATH.length) % PATH.length] * 400;
  return at(k) + (at(k + 1) - at(k)) * f * f * (3 - 2 * f);
};
// 道と、block（大きな絵の置き場所 [横, 縦, 横半径, 縦半径]）を避けて、すき間なく散らす
function scatter(dx: number, dy: number, y0: number, y1: number, clear: number, block: number[][], art: (y: number) => string, s0 = .8, s1 = 1.1): Item[] {
  const out: Item[] = [];
  for (let y = y0, r = 0; y < y1; y += dy, r++) for (let x = (r % 2) * dx / 2; x < 400 + dx / 2; x += dx) {
    const a = x + rnd(-.25, .25) * dx, b = y + rnd(-.25, .25) * dy;
    if (Math.abs(a - roadX(b)) < clear || Math.abs(a - roadX(b - 20)) < clear || block.some(([bx, by, rx, ry]) => Math.abs(a - bx) < rx && Math.abs(b - by) < ry)) continue;
    out.push([a, b, rnd(s0, s1), art(b), rnd() < .5]);
  }
  return out;
}
// 羊皮紙のしみと、紙の目
const paper = (tint: string) => range(26, () => flat(puff(rnd(0, 400), rnd(0, HEIGHT), rnd(20, 80), rnd(12, 46), 9), pick([tint, C.woodDark, C.cream]), rnd(.04, .1))).join('') + tex(`M0 0H400V${HEIGHT}H0Z`, 'grain', .7);
// 上の世界との境目。揺れた稜線で終わる地面
const rim = (f: string) => {
  const top = range(11, (k): P => [k * 42 - 10, -16 + Math.sin(k * 1.7) * 11 + rnd(-4, 4)]), low = range(11, (k): P => [410 - k * 42, 46 + rnd(-12, 12)]);
  return flat(curve(top) + 'L' + curve(low).slice(1) + 'Z', f) + ink(curve(top), 1.3) + ink(curve(top.map(([x, y]): P => [x, y + 6])), .7, INK, .45);
};
const waves = (y0: number, y1: number, gap: number, c: string, o: number, w = 1) => ink(range(Math.floor((y1 - y0) / gap), k => {
  let d = '', x = rnd(-30, 0); const y = y0 + k * gap;
  while (x < 400) { const n = Math.floor(rnd(2, 7)); d += `M${x.toFixed(0)} ${(y + rnd(-1.5, 1.5)).toFixed(1)}` + 'q5-6 10 0t10 0'.repeat(n); x += n * 20 + rnd(8, 30); }
  return d;
}).join(''), w, c, o);

// ---- 1. 海獣の海 ----
const sea = () => {
  const isle = (w: number) => path(curve([[-w, 0], [-w * .8, -7], [-w * .2, -11], [w * .5, -8], [w, 0], [w * .3, 6], [-w * .5, 5]], true), C.paper, 1.2) + ink(curve([[-w * 1.1, 4], [-w * .4, 11], [w * .4, 11], [w * 1.1, 3]]) + curve([[-w * 1.15, 8], [0, 17], [w * 1.15, 7]]), .8, C.cream, .8);
  const harbour = isle(74) + stack([[-46, -4, .72, A.house({ roof: C.red })], [-12, -6, .8, A.chapel()], [44, -4, .78, A.tower(20, 58, C.cream, C.red)], [18, 1, .6, A.house({ roof: C.blue, d: 20 })], [-62, 0, .5, A.oak()], [62, 0, .5, A.pine()]]);
  const rocks = isle(34) + stack([[-10, -3, .8, A.rock(26, 24)], [10, 0, .8, A.rock(20, 14)], [2, -4, .5, A.pine()]]);
  const swim: Item[] = scatter(74, 60, 90, 930, 46, [[100, 760, 115, 80], [290, 420, 112, 70], [90, 130, 86, 90], [290, 590, 60, 40]], () => A.fish(pick([C.red, C.gold, C.bone, C.olive])), .6, .95);
  return paper(C.blueDark) + waves(20, 960, 13, INK, .38) + waves(26, 960, 26, C.cream, .4, .9)
    + `<path d="M0 60Q50 74 90 46T200 60 300 34 400 58V-4H0Z" fill="#8f9160" />` + ink('M0 60Q50 74 90 46T200 60 300 34 400 58', 1.4) + ink('M0 67Q50 81 92 53T200 67 300 41 400 65M0 74Q50 88 94 60T200 74 300 48 400 72', .9, C.cream, .8) + A.grass(60, 0, 400, -30, 44)
    + stack([...scatter(34, 20, -30, 50, 34, [], () => pick([A.oak(), A.pine(), A.bush()]), .5, .7), ...swim, [92, 160, 1, harbour], [272, 478, 1.08, A.serpent()], [366, 596, .8, rocks], [26, 640, .7, rocks], [360, 250, .72, rocks], [330, 905, .62, A.compass(46)]])
    + put(270, 482, 1.6, A.splash) + put(194, 484, 1.2, A.splash);
};

// ---- 2. 狩りの森 ----
const forest = () => {
  const glade = (w: number, h: number) => flat(puff(0, 0, w, h, 14), C.paper, .5) + A.grass(26, -w * .8, w * .8, -h * .6, h * .7) + A.flowers(9, -w * .8, w * .8, -h * .5, h * .7);
  const camp = path('M-26 0-4-38 4-38 26 0Z', C.red, 1.2) + tex('M4 0V-38L26 0Z', 'hatch') + path('M-9 0 0-34 9 0Z', C.woodDark, 1) + ink('M-13 0-3-36M13 0 3-36', .8, C.gold) + A.flag(0, -37, C.blue);
  const blocks = [[105, 760, 92, 62], [290, 456, 104, 84], [70, 130, 72, 60], [350, 610, 40, 30]];
  return paper(C.greenDark) + rim('#a3975a') + put(98, 756, 1, glade(98, 66)) + put(290, 452, 1, glade(112, 88)) + put(72, 136, 1, glade(78, 62)) + A.grass(150, 0, 400, 0, 960)
    + stack([...scatter(37, 25, -4, 955, 36, blocks, y => rnd() < .34 ? A.pine(C.greenDark, rnd(54, 68)) : rnd() < .12 ? A.bush(C.olive) : A.oak(pick([C.green, C.green, C.olive, '#4f6844', y < 420 ? '#96723a' : C.green]))),
      [62, 742, 1.15, A.stag], [142, 772, .9, A.stag, true], [92, 806, .9, A.bush()], [262, 444, 1.4, A.chapel()], [226, 482, 1.1, A.well], [346, 520, 1.05, A.unicorn, true], [244, 402, .9, A.oak()], [56, 152, 1.1, camp], [108, 168, 1, A.boar, true], [352, 622, 1, A.boar]]);
};

// ---- 3. 麦の村 ----
const fields = () => {
  const crops = [C.ochre, C.olive, '#c9a455', C.green, '#a98645', '#b59a52'];
  let land = '';
  for (let y = -14, k = 0; y < 990; y += 58, k++) {
    land += A.hill(-20, 210 + rnd(-30, 40), y, 26, Math.min(y + 130, 972), crops[k % 6], pick([1, 2, 0])) + A.hill(150 + rnd(-30, 30), 420, y + 26, 28, Math.min(y + 150, 972), crops[(k + 3) % 6], pick([1, 2, 1]));
  }
  const blocks = [[95, 760, 104, 74], [285, 440, 112, 76], [75, 135, 82, 72]];
  const village = stack([[-62, -26, .85, A.house({ thatch: true, roof: C.ochre, smoke: true })], [-10, -34, .95, A.chapel()], [50, -14, .8, A.house({ roof: C.red })], [-40, 14, .9, A.house({ roof: C.red, d: 30 })], [22, 22, .95, A.house({ thatch: true, roof: C.ochre, d: 32, smoke: true })], [-4, 6, .8, A.well], [-80, 14, .8, A.oak()], [80, 14, .85, A.oak()], [68, 36, .7, A.bush()], [-70, 32, .7, A.bush()]]);
  return land + tex('M0 0H400V960H0Z', 'grain', .5) + A.grass(90, 0, 400, 10, 950)
    + stack([...scatter(48, 40, 12, 950, 40, blocks, () => { const r = rnd(); return r < .26 ? A.sheep() : r < .42 ? A.sheaf : r < .56 ? A.hay : r < .74 ? A.bush(C.green) : A.oak(pick([C.green, C.olive])); }, .7, .95),
      [92, 776, 1, village], [252, 486, 1.55, A.millBody], [340, 480, .95, A.house({ thatch: true, roof: C.ochre, d: 30 })], [326, 418, .8, A.house({ roof: C.red, smoke: true })], [300, 500, 1, A.hay], [200, 480, .9, A.sheep(), true], [186, 460, .8, A.sheep()], [70, 160, 1.15, A.chapel()], [34, 128, .85, A.oak()], [122, 180, 1, A.sheep()], [100, 192, .9, A.sheep(), true], [28, 196, .9, A.hay]])
    + A.flowers(60, 0, 400, 10, 950);
};

// ---- 4. 鐘の都 ----
const town = () => {
  const roofs = [C.red, C.red, '#8b4a32', C.blue, C.ochre];
  const wall = range(9, k => {
    const x = k * 50, d = `M${x - 25} 0V-24H${x + 25}V0Z`;
    return path(d, C.stone, 1.1) + tex(d, 'brick', .8) + path(range(5, i => `M${x - 25 + i * 10} -24v-6h6v6Z`).join(''), C.stone, .8);
  }).join('') + range(5, k => put(k * 100, 3, 1, A.tower(24, 44, C.stone, k % 2 ? C.red : C.blue, 1.1))).join('');
  const square = (w: number, h: number) => path(puff(0, 0, w, h, 15), C.paper, 1) + tex(oval(0, 0, w * .9, h * .9), 'brick', .28);
  const blocks = [[92, 752, 84, 56], [290, 420, 110, 122], [74, 118, 44, 40]];
  return paper(C.wood) + tex('M0 0H400V860H0Z', 'brick', .22) + put(92, 756, 1, square(98, 60)) + put(290, 480, 1, square(112, 46))
    + stack([...scatter(50, 42, 56, 868, 38, blocks, () => rnd() < .1 ? A.oak() : A.house({ w: rnd(23, 31), h: rnd(20, 34), d: rnd(16, 28), roof: pick(roofs), wall: pick([C.cream, C.cream, C.paper, '#cfae83']), style: rnd() < .7 ? 'timber' : 'stone', smoke: rnd() < .22 }), .84, 1.02),
      [252, 484, 1.12, A.cathedral()], [60, 742, 1.1, A.stall(C.red)], [106, 734, 1.1, A.stall(C.blue)], [146, 756, 1.1, A.stall(C.olive)], [44, 780, 1.1, A.stall(C.ochre)], [98, 776, 1.35, A.well], [138, 796, .9, A.hay], [76, 146, 1.25, A.tower(30, 84, C.cream, C.blue, 1.9)], [0, 904, 1, wall], [0, 8, 1, wall]])
    + A.grass(50, 0, 400, 916, 958) + stack(scatter(44, 22, 922, 958, 36, [[70, 930, 80, 40]], () => pick([A.oak(), A.bush()]), .5, .7));
};
const clockFace = path(oval(0, 0, 11), C.goldLight, 1.3) + ink(range(12, k => { const t = k * Math.PI / 6; return `M${(Math.cos(t) * 8).toFixed(1)} ${(Math.sin(t) * 8).toFixed(1)}L${(Math.cos(t) * 10).toFixed(1)} ${(Math.sin(t) * 10).toFixed(1)}`; }).join('') + 'M0 0V-7M0 0L5 2', 1);

// ---- 5. 竜の峰 ----
const peaks = () => {
  // 山は背が高いので、見せたいものの手前（下側）を広めに空ける
  const blocks = [[100, 800, 122, 112], [292, 500, 116, 116], [70, 176, 84, 92]];
  const rowsOf: Item[] = scatter(88, 66, 18, 950, 14, blocks, y => A.peak(rnd(88, 128), rnd(70, 104), pick([C.stone, C.stoneDark, '#a8927a', '#94866f']), y < 560), .85, 1.1);
  const mist = (x: number, y: number, w: number) => flat(puff(x, y, w, 9, 11), C.cream, .4) + ink(curve([[x - w, y + 3], [x - w * .3, y - 2], [x + w * .4, y + 3], [x + w, y]]), .8, C.cream, .8);
  const mine = path('M-20 0V-18Q-18-32 0-32T20-18V0Z', '#22160f', 1.4) + ink('M-20 0V-20M20 0V-20M-24-22H24', 4) + ink('M-20 0V-20M20 0V-20M-24-22H24', 2.2, C.wood) + ink('M-14 6 14 6M-18 10 18 10M-10 2-22 14M10 2 22 14', 1.2) + path('M-9-2-7-12H7L9-2Z', C.stoneDark, 1) + range(5, k => path(oval(-5 + k * 2.6, -13, 2.4), C.gold, .6)).join('') + path(oval(-5, -1, 2.4) + oval(5, -1, 2.4), C.woodDark, .8);
  return paper(C.redDark) + stack([...rowsOf, ...scatter(40, 30, 60, 955, 40, blocks, () => rnd() < .6 ? A.pine(C.greenDark, rnd(40, 58)) : A.rock(rnd(14, 28), rnd(10, 20)), .7, .95),
    [292, 520, 1.9, A.peak(122, 112, C.stone, true)], [214, 526, 1, A.peak(90, 84, C.stoneDark, true)], [372, 530, 1, A.peak(96, 92, '#a8927a', true)], [290, 526, 1.25, mine], [236, 548, .95, A.pine()], [346, 552, 1.05, A.pine()], [330, 562, .8, A.house({ style: 'stone', roof: C.wood, smoke: true })], [252, 560, .8, A.rock(34, 20)],
    [100, 818, .94, A.dragon()], [30, 846, .8, A.rock(40, 26)], [176, 846, .9, A.pine()], [10, 856, 1, A.pine()],
    [74, 196, 1.45, A.peak(118, 66, C.stone, true)], [66, 122, 1.05, A.chapel()], [30, 128, .8, A.tower(18, 44, C.cream, C.red)], [104, 214, .9, A.pine()], [38, 218, .9, A.pine()], [360, 640, 1, A.rock(40, 30)]])
    + mist(60, 214, 70) + mist(300, 640, 90) + mist(330, 238, 60) + mist(120, 660, 70) + mist(330, 30, 80) + mist(90, 18, 90);
};

// ---- 6. 天球 ----
const heaven = () => {
  const orbit = range(9, k => oval(290, 424, 92 + k * 30, 92 + k * 30)).join('');
  const link = (p: P[]) => ink(p.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(''), 1, C.goldLight, .75) + p.map(([x, y]) => put(x, y, 1, A.star(6))).join('');
  const sky: Item[] = scatter(33, 30, 14, 955, 30, [[96, 760, 74, 78], [290, 424, 104, 104], [84, 110, 66, 74]], () => A.star(rnd(2, 7), pick([4, 5, 8])), .8, 1.1);
  return paper('#0f1836') + ink(orbit, .9, C.gold, .4) + ink(range(60, k => { const t = k * Math.PI / 30; return `M${(290 + Math.cos(t) * 122).toFixed(1)} ${(424 + Math.sin(t) * 122).toFixed(1)}L${(290 + Math.cos(t) * 128).toFixed(1)} ${(424 + Math.sin(t) * 128).toFixed(1)}`; }).join(''), 1, C.gold, .6)
    + stack(sky) + link([[176, 700], [196, 664], [170, 622], [206, 590], [180, 556]]) + link([[330, 76], [366, 44], [384, 92], [350, 132], [330, 76]]) + link([[196, 390], [150, 372], [176, 330], [140, 300]])
    + put(98, 764, 1.3, A.moon) + put(82, 190, 1.32, A.armillary()) + stack([[16, 880, 1, A.cloud()], [146, 868, .9, A.cloud()], [372, 640, 1, A.cloud()], [390, 900, 1.1, A.cloud()], [24, 480, .8, A.cloud()], [384, 270, .9, A.cloud()], [20, 300, .7, A.cloud()], [340, 540, .7, A.cloud()], ...range(12, (k): Item => [k * 37 - 4, k % 2 ? 4 : -9, rnd(.95, 1.2), A.cloud()])]);
};
const comet = path('M0-7Q-50-22-120-46-70-8-4 8Q-50 6-90 2-50 14 0 9Z', C.goldLight, 1) + ink('M-8-2Q-50-14-92-30M-8 3Q-44 0-70-4', .8) + A.star(17);

// sky: 下の色 → 途中 → 上の色。上の色は次の世界の下の色と同じにして、つながって見せる
// alive: ゆっくり動くもの [横, 縦, 倍率, 絵, 動き]
type Alive = [x: number, y: number, scale: number, art: string, how: string];
const PLACES: { name: string; sky: string[]; art: () => string; alive: () => Alive[] }[] = [
  { name: '海獣の海', sky: ['#1b2748', '#37626a', '#5f8c86', '#5f8c86'], art: sea, alive: () => [[92, 782, 1.25, put(0, 40, 1, A.ship() + put(0, 12, 1.7, A.splash)), 'bob slow']] },
  { name: '狩りの森', sky: ['#8f9160', '#7d8150', '#8d8a52', '#a3975a'], art: forest, alive: () => [[330, 330, .8, A.birds(5), 'drift slow'], [190, 640, .7, A.birds(3), 'drift']] },
  { name: '麦の村', sky: ['#a3975a', '#c0a860', '#cdb16c'], art: fields, alive: () => [[250, 399, 1.45, A.millSails, 'spin'], [150, 330, .8, A.birds(5), 'drift slow']] },
  { name: '鐘の都', sky: ['#cdb16c', '#cbae78', '#b99a72'], art: town, alive: () => [[76, 92, 1, clockFace, ''], [150, 640, .9, A.birds(5), 'drift slow']] },
  { name: '竜の峰', sky: ['#b99a72', '#9a7f6a', '#4a4a68'], art: peaks, alive: () => [[200, 420, .9, A.birds(3), 'drift slow']] },
  { name: '天球', sky: ['#4a4a68', '#28365f', '#1b2748'], art: heaven, alive: () => [[290, 424, 1.42, A.rays(28, 34, 70), 'spin slow'], [290, 424, 1.42, A.sunFace, ''], [190, 224, .62, comet, 'drift slow'], [52, 590, .8, A.wind(), 'drift slow']] },
];

const cache: string[] = [];
const layer = (cls: string, top: number, height: number, style: string, inner = '') => `<div class="${cls}" style="top:${top}px;height:${height}px;${style}">${inner}</div>`;
// k 番目の世界の絵。top は地図の上端からの位置
export function place(k: number, top: number): string {
  const n = k % PLACES.length, { art, alive } = PLACES[n];
  if (!cache[n]) {
    reseed(n * 101 + 7);
    cache[n] = `<svg viewBox="0 ${-UP} 400 ${UP + HEIGHT + DOWN}" preserveAspectRatio="none">${art()}</svg>` + alive().map(([x, y, s, a, how], i) =>
      `<svg class="alive ${how}" viewBox="-130 -130 260 260" style="left:${x / 4}%;top:${y + UP}px;width:${260 * s}px;height:${260 * s}px;margin:${-130 * s}px;animation-delay:${-i * 1.7}s">${a}</svg>`).join('');
  }
  return layer('place', top - UP, UP + HEIGHT + DOWN, '', cache[n]);
}
// 地図全体。地の色をすべて敷き、絵は奥（上）の世界から手前へ重ね、最後に名札を置く
export function scenes(places: number, from = 0): string {
  const each = (f: (k: number, top: number) => string) => range(places, i => f(from + places - 1 - i, i * HEIGHT)).join('');
  return each((k, top) => layer('land', top, HEIGHT + 1, `background:linear-gradient(to top,${PLACES[k % PLACES.length].sky.join()})`)) + each(place)
    + each((k, top) => layer('name', top + 876, 70, '', `<svg viewBox="0 -40 400 70" preserveAspectRatio="xMinYMid meet">${put(78, 0, .92, A.banner(PLACES[k % PLACES.length].name))}</svg>`));
}
export const names = PLACES.map(p => p.name);
