// 地図の景色。10問で1つの世界になり、下から順に登っていく。ゲームのルールとは関係しない。
// 絵は 400×960 の座標で描く。道は PATH の位置を通るので、大きなものは道の反対側に置く。
import { words } from './i18n.ts';
import { C, INK, curve, flare, flat, glow, ink, oval, path, pick, puff, put, range, reseed, rnd, seg, stack, tex, type P } from './ink.ts';
import * as L from './life.ts';
import * as O from './lore.ts';
import * as A from './scenery.ts';

export const PATH = [.5, .74, .8, .62, .36, .2, .22, .42, .66, .6];   // 世界の中の10問の横位置
export const HEIGHT = 960;
// 背の高いものが上の世界へ、地形のすそが下の世界へはみ出せるように、絵は少し大きく描いて重ねる
export const UP = 170, DOWN = 60;

type Item = [x: number, y: number, s: number, art: string, flip?: boolean];
const GAP = HEIGHT / PATH.length;
const roadX = (y: number) => {
  const u = (HEIGHT - GAP / 2 - y) / GAP, k = Math.floor(u), f = u - k, at = (n: number) => PATH[(n + PATH.length) % PATH.length] * 400;
  return at(k) + (at(k + 1) - at(k)) * f * f * (3 - 2 * f);
};
// 道と、block（大きな絵の置き場所 [横, 縦, 横半径, 縦半径]）を避けて、すき間なく散らす
function scatter(dx: number, dy: number, y0: number, y1: number, clear: number, block: number[][], art: (y: number, x: number) => string, s0 = .8, s1 = 1.1): Item[] {
  const out: Item[] = [];
  for (let y = y0, r = 0; y < y1; y += dy, r++) for (let x = (r % 2) * dx / 2; x < 400 + dx / 2; x += dx) {
    const a = x + rnd(-.25, .25) * dx, b = y + rnd(-.25, .25) * dy;
    if (Math.abs(a - roadX(b)) < clear || Math.abs(a - roadX(b - 20)) < clear || block.some(([bx, by, rx, ry]) => Math.abs(a - bx) < rx && Math.abs(b - by) < ry)) continue;
    out.push([a, b, rnd(s0, s1), art(b, a), rnd() < .5]);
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
const waves = (y0: number, y1: number, gap: number, c: string, o: number, w = 1, skip = (_x: number, _y: number) => false) => ink(range(Math.floor((y1 - y0) / gap), k => {
  let d = '', x = rnd(-30, 0); const y = y0 + k * gap;
  while (x < 400) { const n = Math.floor(rnd(2, 5)); if (skip(x + n * 10, y)) { x += 20; continue; } d += `M${x.toFixed(0)} ${(y + rnd(-1.5, 1.5)).toFixed(1)}` + 'q5-6 10 0t10 0'.repeat(n); x += n * 20 + rnd(8, 30); }
  return d;
}).join(''), w, c, o);

// 道や大きな絵のない所にだけ波を描く
const calm = (blocks: number[][]) => (x: number, y: number) => blocks.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 < 1);

// ---- 1. 海獣の海 ----
// 海図の等深線と波の白い縁。小さい波は既存の波線の間に散らす
const breakers = (x: number, y: number, size: number) => put(x, y, size,
  path('M-47 6C-28 6-28-18-9-16Q4-13-2-4Q-6-1-8-6Q-4-11-11-9Q-17-6-13 0C3 12 5-14 24-9Q36-4 27 2Q20 2 23-4Q16-1 21 6Q29 11 45 6Q25 16-2 8Q-14 14-24 9Z', '#1e7888', 1)
  + ink('M-45 6C-28 6-28-18-9-16Q4-13-2-4Q-6-1-8-6M-4 3C6 3 6-14 24-9Q36-4 27 2M-36 10Q-23 13-17 8M20 7Q26 11 43 6', 2.2, '#bfe6c9')
  + ink('M-31 5L-19-5M-25 6L-17-1M1 6L13-2M8 7L16 1', 1.2, '#87c5b8')
  + flat(oval(-22, -19, 2) + oval(-17, -24, 1.2) + oval(15, -14, 1.6), '#ffefc1'));
const tide = () => {
  const contour = 'M-20 221Q163 174 168 265T275 341Q439 291 440 501Q388 617 287 566T124 615C93 649 8 578-33 638Z';
  return flat(contour, '#5de6cd', .1) + ink(contour, 1.4, '#c0ecd2', .34)
    + ink('M-23 235Q153 192 155 269T275 355Q424 306 430 496Q388 600 290 553T114 602C90 632 8 562-26 625', .8, '#baffef', .5)
    + [[37, 383, .68], [323, 520, .62], [108, 631, .76], [274, 763, .65], [51, 860, .65], [211, 859, .48], [184, 240, .55]].map(([x, y, s]) => breakers(x, y, s)).join('')
    + range(46, k => {
      const x = (19 + k * 157) % 400, y = 124 + k * 263 % 780;
      return Math.abs(x - roadX(y)) > 44 ? flare(x, y, 2 + (k % 4), '#b3f7da') : '';
    }).join('');
};

const sea = () => {
  const isle = (w: number) => path(curve([[-w, 0], [-w * .8, -7], [-w * .2, -11], [w * .5, -8], [w, 0], [w * .3, 6], [-w * .5, 5]], true), C.paper, 1.2) + ink(curve([[-w * 1.1, 4], [-w * .4, 11], [w * .4, 11], [w * 1.1, 3]]) + curve([[-w * 1.15, 8], [0, 17], [w * 1.15, 7]]), .8, C.cream, .8);
  const harbour = isle(74) + stack([[-46, -4, .72, A.house({ roof: C.red })], [-14, -8, .7, A.house({ roof: C.ochre, thatch: true })], [50, -5, .8, A.lighthouse], [12, 1, .66, A.house({ roof: C.blue, d: 20 })], [-62, 0, .5, A.oak()], [34, 2, .6, L.folk()]]);
  const shoal = (x: number, y: number, n: number, f: string, flip: boolean) => range(n, k => put(x + (k % 3) * 25 + (k > 2 ? 12 : 0), y + Math.floor(k / 3) * 14 + (k % 2) * 7, rnd(.55, .75), A.fish(f), flip)).join('');
  const swells = [[200, 750], [354, 664], [232, 566], [30, 676]].map(([x, y]) => put(x, y, rnd(.6, .8), L.swell)).join('');
  // 沖は長いうねり、岸は静かな水面
  const deep = ink(range(14, k => { const y = 706 + k * 18; return `M${rnd(-40, 0).toFixed(0)} ${y}` + 'q14-9 28 0t28 0'.repeat(8); }).join(''), 1.1, INK, .34) + ink(range(26, () => `M${rnd(0, 380).toFixed(0)} ${rnd(74, 116).toFixed(0)}h${rnd(8, 26).toFixed(0)}`).join(''), .9, C.cream, .5);
  return paper(C.blueDark) + waves(118, 700, 15, INK, .3, 1, calm([[92, 800, 100, 60], [290, 470, 120, 60], [318, 205, 90, 50], [50, 560, 60, 50], [334, 800, 60, 50], [316, 316, 62, 40]])) + deep + waves(110, 960, 30, C.cream, .4, .9, calm([[92, 800, 90, 50], [318, 205, 80, 40]])) + swells + tide()
    + `<path d="M0 60Q50 74 90 46T200 60 300 34 400 58V-4H0Z" fill="#8f9160" />` + ink('M0 60Q50 74 90 46T200 60 300 34 400 58', 1.4) + ink('M0 67Q50 81 92 53T200 67 300 41 400 65M0 74Q50 88 94 60T200 74 300 48 400 72', .9, C.cream, .8) + A.grass(60, 0, 400, -30, 44)
    + shoal(182, 662, 4, C.gold, true) + shoal(312, 616, 5, C.red, true) + shoal(20, 252, 5, C.bone, false) + put(358, 806, .84, O.ripples)
    + stack([...scatter(34, 20, -30, 50, 34, [], () => pick([A.oak(), A.pine(), A.bush()]), .5, .7), [92, 160, 1, harbour], [318, 208, .74, A.whale() + put(6, 6, 2.6, A.splash)], [276, 478, 1.08, A.serpent()], [52, 566, 1.05, L.mermaid()], [316, 318, 1.05, A.whirl], [338, 896, .55, A.compass(46)]])
    + put(318, 478, 1.1, `<path d="M-22 0q5-7 10 0t10 0 10 0 10 0V9Q-2 14-22 9Z" fill="#3f6e74"/>` + A.splash) + put(262, 484, 1.2, A.splash) + put(194, 484, 1.2, A.splash) + put(40, 576, 1.3, A.splash) + put(319, 452, 1, O.sigil(0));
};

// ---- 2. 狩りの森 ----
const forest = () => {
  const glade = (w: number, h: number) => path(curve(range(12, (k): P => { const t = k / 6 * Math.PI, r = rnd(.72, 1.12); return [Math.cos(t) * w * r, Math.sin(t) * h * r]; }), true), '#d6c17a', 0) + A.grass(26, -w * .8, w * .8, -h * .6, h * .7) + A.flowers(9, -w * .8, w * .8, -h * .5, h * .7);
  const verge = (x: number, y: number, w: number, h: number): Item[] => range(16, k => { const t = k / 16 * Math.PI * 2 + rnd(-.15, .15); return [x + Math.cos(t) * w, y + Math.sin(t) * h, rnd(.6, .9), rnd() < .5 ? A.fern : A.bush(pick(['#566a40', C.green, C.olive]))] as Item; }).filter(([a, b]) => Math.abs(a - roadX(b)) > 34);
  const camp = path('M-26 0-4-38 4-38 26 0Z', C.red, 1.6) + tex('M4 0V-38L26 0Z', 'hatch') + path('M-9 0 0-34 9 0Z', C.woodDark, 1) + ink('M-13 0-3-36M13 0 3-36', .8, C.gold) + A.flag(0, -37, C.blue);
  const fire = glow(26, 1, 0, -6) + ink('M-8 0 8-4M-8-4 8 0', 3.4) + ink('M-8 0 8-4M-8-4 8 0', 1.8, C.wood) + path('M-6-3Q-9-12-3-12-2-20 2-23 3-15 7-13 9-7 5-3Z', C.red, 1) + path('M-3-3Q-3-10 1-14 5-8 3-3Z', C.gold, .7);
  const blocks = [[104, 790, 104, 78], [300, 482, 112, 112], [70, 156, 84, 78], [352, 656, 52, 52], [345, 100, 60, 66], [284, 262, 34, 34], [370, 180, 40, 40]];
  // 道と空き地から離れた木ほど暗く、細部を省く
  const tree = (y: number, x: number) => {
    const deep = Math.abs(x - roadX(y)) > 95, f = deep ? ['#245445', '#517049', '#33614e'] : [C.green, C.green, C.olive, y < 420 ? '#9c7638' : '#6f8450'], r = rnd();
    return r < .34 ? A.pine(deep ? '#203e3b' : C.greenDark, rnd(54, 68)) : r < .42 ? A.bush(pick(f)) : A.oak(pick(f));
  };
  return paper(C.greenDark) + rim('#a3975a') + put(104, 768, 1, glade(108, 68)) + put(302, 470, 1, glade(116, 88)) + put(72, 146, 1, glade(84, 62)) + put(352, 640, 1, glade(52, 30)) + A.grass(150, 0, 400, 0, 960)
    + stack([...scatter(37, 25, -4, 955, 36, blocks, tree), ...verge(104, 768, 104, 66), ...verge(302, 470, 112, 86), ...verge(72, 146, 80, 60), ...verge(352, 640, 50, 30), ...[304, 322, 341, 360, 379, 396].map((x, k): Item => [x, 122 + k % 2 * 14, 1.15, A.pine('#26372a', 74)]), [384, 196, 1, A.deadOak], [268, 258, 1, A.scorched], [300, 274, .8, A.scorched],
      [138, 756, .92, L.stag], [92, 740, .8, L.doe, true], [78, 806, .9, L.hound()], [128, 820, .85, L.hound(C.ochre)], [28, 812, 1.15, L.hunter], [262, 446, 1.15, A.hermitage], [218, 484, 1.15, A.well], [330, 524, .98, L.unicorn], [300, 534, 1, A.fern], [362, 536, 1.1, A.fern], [44, 150, 1.05, camp], [92, 172, .9, fire], [122, 176, 1.05, L.traveller, true], [352, 654, 1, L.boar, true]])
    + put(218, 463, .8, O.carved(1));
};

// ---- 3. 麦の村 ----
const fields = () => {
  const crops = [C.ochre, C.olive, '#ebb552', C.green, '#bc743a', '#ebcd74'];
  let land = '';
  for (let y = -14, k = 0; y < 990; y += 58, k++) {
    if (k === 3) land += A.hill(226, 440, 128, 78, 260, '#465a3a');   // 火の鳥の背景になる暗い丘
    land += A.hill(-20, 210 + rnd(-30, 40), y, 26, Math.min(y + 130, 972), crops[k % 6], pick([1, 2, 0])) + A.hill(150 + rnd(-30, 30), 420, y + 26, 28, Math.min(y + 150, 972), crops[(k + 3) % 6], pick([1, 2, 1]));
  }
  // 丘の稜線に沿った生け垣
  const hedge = (x0: number, x1: number, y: number): Item[] => range(Math.round((x1 - x0) / 13), k => { const x = x0 + k * 13; return [x, y - Math.sin((x - x0) / (x1 - x0) * Math.PI) * 9 + rnd(-1, 1), rnd(.55, .75), A.bush(pick([C.green, '#566a40']))] as Item; }).filter(([x, y]) => Math.abs(x - roadX(y)) > 34);
  const blocks = [[95, 760, 104, 84], [285, 450, 112, 92], [90, 148, 92, 92], [330, 560, 84, 40], [70, 590, 80, 40], [340, 660, 84, 58], [345, 110, 78, 74], [290, 276, 60, 34], [160, 200, 60, 30]];
  const village = stack([[-62, -26, .85, A.house({ thatch: true, roof: C.ochre, smoke: true })], [-10, -34, .95, A.chapel()], [50, -14, .8, A.house({ roof: C.red })], [-40, 14, .9, A.house({ roof: C.red, d: 30 })], [22, 22, .95, A.house({ thatch: true, roof: C.ochre, d: 32, smoke: true })], [-4, 6, .8, A.well], [-14, 14, .75, L.folk()], [6, 30, .75, L.folk(), true], [-80, 14, .8, A.oak()], [80, 14, .85, A.oak()], [68, 36, .7, A.bush()], [-70, 32, .7, A.bush()]]);
  return land + tex('M0 0H400V960H0Z', 'grain', .5) + A.grass(90, 0, 400, 10, 950) + A.flowers(50, 0, 400, 10, 950)
    + stack([...scatter(64, 54, 12, 950, 40, blocks, () => { const r = rnd(); return r < .14 ? A.sheep() : r < .28 ? A.hay : r < .62 ? A.bush(C.green) : A.oak(pick([C.green, C.olive])); }, .7, .95),
      ...hedge(0, 150, 640), ...hedge(230, 400, 690), ...hedge(210, 400, 318), ...range(17, (k): Item => [-10 + k * 13, 224 + Math.sin(k) * 3, rnd(.6, .85), A.bush(pick([C.green, '#566a40']))]), ...hedge(0, 130, 290), ...hedge(0, 130, 520),
      [92, 776, 1, village], [92, 150, 1, knollArt()], [252, 486, 1.55, A.millBody], [338, 474, 1, A.barn], [326, 412, .8, A.house({ roof: C.red, smoke: true })],
      [286, 556, 1, L.reaper(C.red)], [318, 562, 1, L.reaper(C.blue)], [350, 568, 1, L.reaper(C.olive)], ...range(5, (k): Item => [392 - k * 9, 548 + k % 2 * 5, .9, A.sheaf]), [74, 598, .9, L.plough], [330, 666, .82, L.cart], [204, 712, 1, L.traveller], [156, 186, .95, L.torch(C.red), true], [140, 193, .95, L.torch(C.blue), true], [125, 201, .95, L.torch(C.olive), true]])
    + put(252, 447, .8, O.carved(2)) + put(300, 262, .62, O.shade);
};
const knollArt = () => {
  const d = curve([[-108, 70], [-96, 14], [-52, -36], [8, -48], [66, -30], [100, 14], [110, 70]]);
  return flat(d + 'Z', '#cfa64e') + ink(d, 1.4) + ink(range(9, k => curve([[-92 + k * 3, 22 + k * 7], [-10, -38 + k * 11], [92 - k * 2, 22 + k * 7]])).join(''), .6, INK, .35) + put(2, 8, 1, O.cropMark(60)) + stack([[-78, 10, .8, A.sheep(), true], [-62, 40, .85, A.sheep(), true], [-20, 54, .9, A.sheep(), true], [70, -14, .7, A.sheep()]]);
};

// ---- 4. 鐘の都 ----
const town = () => {
  // 道の通る所は壁を切り、門の塔を両側に立てる
  const wall = flat(seg([[176, 12], [274, 12], [262, -34], [186, -34]]), '#c9b282') + tex(seg([[176, 12], [274, 12], [262, -34], [186, -34]]), 'brick', .4) + range(9, k => {
    if (k === 4 || k === 5) return '';
    const x = k * 50, d = `M${x - 25} 0V-24H${x + 25}V0Z`;
    return path(d, C.stone, 1.1) + tex(d, 'brick', .8) + path(range(5, i => `M${x - 25 + i * 10} -24v-6h6v6Z`).join(''), C.stone, .8);
  }).join('') + path('M175 0V-28H181V2ZM275 0V-28H269V2Z', '#4a3a2c', 1.2) + put(160, 5, 1, A.gate) + put(290, 5, .8, A.gate) + put(18, 4, .85, A.squareTower(28, 42)) + put(390, 4, .85, A.squareTower(28, 42));
  const square = (w: number, h: number) => { const d = curve(range(11, (k): P => { const t = k / 11 * Math.PI * 2, r = rnd(.86, 1.08); return [Math.cos(t) * w * r, Math.sin(t) * h * r]; }), true); return path(d, '#d8c69a', .8) + tex(d, 'brick', .3); };
  // 下から、市の立つ下町、運河、大聖堂の石の街、灯のともる鐘楼の街。地区ごとに家のつくりを変える
  const [LOW, STONE, DUSK] = [
    { roofs: [C.red, C.red, '#8b4a32', C.ochre], walls: [C.cream, C.paper, '#d9a98a', '#cfae83'] },
    { roofs: [C.blue, '#5d6b74', '#4c6a58', C.blue], walls: [C.cream, C.stone, '#cbbd9c'] },
    { roofs: ['#7c3b34', '#5a4a5e', C.blueDark, '#8b4a32'], walls: [C.paper, '#c9a27c', '#bfa98a'] },
  ];
  const quarter = (y: number) => y > 600 ? LOW : y > 300 ? STONE : DUSK;
  const blocks = [[92, 748, 104, 72], [234, 716, 50, 46], [290, 450, 112, 122], [88, 170, 44, 66], [120, 240, 24, 26], [186, 164, 70, 44], [350, 130, 84, 84], [262, 236, 46, 24], [200, 590, 420, 52], [352, 536, 50, 30], [150, 664, 60, 24], [214, 812, 40, 30], [372, 712, 40, 40], [166, 424, 30, 26]];
  const lane = (y: number, x: number) => y + Math.sin(x / 62 + y) * 8;
  // 家を軒を接して並べる。左右の向きを混ぜ、ところどころ棟続きの家並みにする
  const row = (y: number): Item[] => { const out: Item[] = []; for (let x = rnd(-20, -6); x < 412;) {
    const b = lane(y, x), { roofs, walls } = quarter(b), lit = b < 300, free = (width: number) => { const mid = x + width / 2, far = (r: number) => r < x - 17 || r > x + width + 17; return far(roadX(b)) && far(roadX(b - 34)) && !blocks.some(([bx, by, rx, ry]) => Math.abs(mid - bx) < rx + width * .3 && Math.abs(b - by) < ry); };
    const n = Math.floor(rnd(2, 5)), kind = rnd();
    if (kind < .34 && free(n * 20)) { out.push([x + n * 10, b, 1, A.terrace(n, walls, roofs, lit)]); x += n * 20 + 1; continue; }
    const w = rnd(22, 34), d = rnd(13, 26), width = w + d;
    if (!free(width)) { x += 5; continue; }
    const flip = rnd() < .45, roof = pick(roofs), wall = pick(walls), art = kind < .5 ? A.hall(roof, wall, lit) : kind < .58 ? A.inn(roof) : A.house({ w, h: rnd(18, 42), d, roof, wall, style: quarter(b) === STONE || rnd() < .25 ? 'stone' : 'timber', smoke: rnd() < .12, lit });
    out.push([flip ? x + width - w / 2 : x + w / 2, b, 1, art, flip]);
    x += width * .86;
  } return out; };
  const lines = range(15, k => 82 + k * 55);
  const lanes = lines.filter(y => Math.abs(y - 580) > 30).map(y => curve(range(12, (k): P => [k * 38 - 8, lane(y, k * 38 - 8) + 11]))).join('');
  const canal = curve(range(12, (k): P => [k * 38 - 8, lane(558, k * 38 - 8) + 14]));
  const crowd: Item[] = [[62, 726, .85, L.folk()], [88, 712, .85, L.folk(), true], [126, 752, .9, L.folk(), true], [70, 772, .9, L.folk()], [140, 780, .9, L.juggler], [28, 760, .9, L.folk()], [150, 716, .85, L.folk()], [216, 752, .85, L.folk()], [258, 756, .85, L.folk(), true], [160, 196, .85, L.folk(), true], [214, 186, .85, L.folk()], [96, 553, .85, L.folk()]];
  const quay = (x: number, n: number): Item => [x, 624, 1, A.terrace(n, [C.cream, '#d9a98a', '#b9c0b4', C.paper, '#d8bd78'], [C.red, '#8b4a32', C.blue])];
  return paper(C.wood) + tex('M0 0H400V860H0Z', 'brick', .16) + ink(lanes, 17, '#5b4630', .5) + ink(lanes, 15, '#d8c69a') + ink(canal, 27, INK, .8) + ink(canal, 24, '#4c7680') + ink(canal, 1, C.cream, .7) + put(196, 580, 1, A.bridge) + put(92, 756, 1, square(98, 66)) + put(290, 494, 1, square(114, 42)) + put(184, 184, 1, square(56, 24))
    + stack([...lines.flatMap(row), quay(66, 6), quay(346, 5),
      [252, 484, 1.12, A.cathedral()], [48, 716, 1.05, A.stall(C.red)], [108, 712, 1.05, A.stall(C.blue)], [152, 736, 1, A.stall(C.olive)], [34, 746, 1.05, A.stall(C.ochre)], [98, 762, 1.2, A.well], ...crowd,
      [236, 744, 1, A.cityHall], [214, 822, 1, A.smithy], [376, 728, 1, A.building], [40, 556, .92, A.crane], [350, 546, .78, A.cloister], [170, 678, .95, A.hall(C.ochre, '#d9a98a'), true], [36, 672, .72, L.cart], [128, 662, .62, A.oak()], [146, 654, .55, A.oak(C.olive)], [196, 650, .85, L.folk()], [206, 652, .85, L.folk(), true], [178, 134, 1, A.terrace(4, DUSK.walls, DUSK.roofs, true)], [186, 190, 1, A.fountain], [168, 440, 1, A.hall(C.blue, C.stone)],
      [214, 502, .9, L.bearer, true], ...range(4, (k): Item => [234 + k * 17, 505 + k % 2 * 3, .88, L.monk, true]), [84, 204, .92, A.belfry], [330, 196, 1.3, A.house({ w: 40, h: 32, d: 48, roof: C.blueDark, lit: true })], [250, 238, 1, L.pointer], [268, 243, .95, L.folk()], [284, 237, 1, L.pointer], [300, 574, 1, A.boat], [84, 572, .9, A.boat, true], [124, 226, 1.1, L.traveller], [0, 904, 1, wall], [0, 8, 1, wall],
      ...range(4, (k): Item => [330 + k * 13, 934 + k % 2 * 5, .9, L.goose, true]), [372, 948, .8, L.folk(), true]])
    + put(196, 772, 1, A.laundry(34)) + put(252, 404, .95, O.sigil(3)) + A.grass(50, 0, 400, 916, 958) + stack(scatter(44, 22, 922, 958, 36, [[70, 930, 80, 40], [340, 935, 80, 34], [160, 935, 30, 34]], () => pick([A.oak(), A.bush()]), .5, .7));
};
const clockFace = path(oval(0, 0, 11), C.goldLight, 1.3) + ink(range(12, k => { const t = k * Math.PI / 6; return `M${(Math.cos(t) * 8).toFixed(1)} ${(Math.sin(t) * 8).toFixed(1)}L${(Math.cos(t) * 10).toFixed(1)} ${(Math.sin(t) * 10).toFixed(1)}`; }).join('') + 'M0 0V-7M0 0L5 2', 1);

// ---- 5. 竜の峰 ----
const peaks = () => {
  const mine = path('M-20 0V-18Q-18-32 0-32T20-18V0Z', '#22160f', 1.8) + ink('M-20 0V-20M20 0V-20M-24-22H24', 4) + ink('M-20 0V-20M20 0V-20M-24-22H24', 2.2, C.wood) + ink('M-14 6 14 6M-18 10 18 10M-10 2-22 14M10 2 22 14', 1.2) + path('M-9-2-7-12H7L9-2Z', C.stoneDark, 1) + range(5, k => path(oval(-5 + k * 2.6, -13, 2.4), C.gold, .6)).join('') + path(oval(-5, -1, 2.4) + oval(5, -1, 2.4), C.woodDark, .8);
  const far = (x0: number, x1: number, y: number, h: number, near: number): Item => [0, y, 1, A.ridge(x0, x1, h, near, y < 600)];
  const bigPeak = (() => { const d = seg([[-66, 6], [-50, -26], [-40, -42], [-30, -72], [-14, -92], [-4, -116], [8, -100], [22, -84], [28, -58], [44, -36], [52, -16], [64, 6]], false, 1), dark = seg([[-4, -116], [2, -92], [-4, -70], [8, -46], [2, -24], [16, -8], [46, -14], [44, -36], [28, -58], [22, -84], [8, -100]], true, .6);
    return `<path d="${d}Z" fill="url(#rock-near)"/>` + flat(dark, '#453456', .45) + tex(dark, 'hatch') + tex(dark, 'cross', .4) + [[[-20, -60], [-8, -44], [-14, -30], [-2, -14], [-22, -20], [-28, -40]], [[-40, -34], [-30, -20], [-34, -8], [-24, 2], [-44, -2], [-48, -18]], [[26, -40], [40, -26], [48, -6], [30, -4], [24, -22]]].map(p => { const f = seg(p as P[], true, 1); return flat(f, '#453456', .4) + tex(f, 'hatch') + ink(f, .6); }).join('') + ink(d, 1.3) + ink('M-4-116l6 24-6 22 12 24-6 22', .9) + ink('M-14-88l-4 14 3 8M-24-72l-3 16 5 10M-10-66l-3 20 5 12M-36-42l-4 12 4 10M-24-38l-2 16 4 8M-44-24l-3 10M14-90l3 12M24-60l4 12', .7) + path('M-4-116L6-101 2-94-1-88-6-96-10-90-14-92Z', C.cream, .8); })();
  // 頂に炉のある山。ここで道は地上を離れる
  const summit = (() => { const d = seg([[-96, 14], [-70, -34], [-52, -58], [-44, -92], [-26, -128], [-20, -156], [20, -156], [30, -122], [46, -98], [54, -58], [78, -30], [98, 14]], false, 1), dark = seg([[6, -156], [20, -156], [30, -122], [46, -98], [54, -58], [70, -36], [30, -20], [18, -60], [22, -96], [8, -126]], true, 1);
    return `<path d="${d}Z" fill="url(#rock-near)"/>` + flat(dark, '#453456', .45) + tex(dark, 'cross') + ink(d, 2) + ink('M-40-86l-6 16 4 12M-22-124l-6 20 5 14M-10-140l-4 22 6 18-5 20M-52-40l-6 14M-30-60l-5 18 6 14', 1) + ink(curve([[-34, 8], [30, -6], [44, -22], [-36, -40], [-30, -58], [30, -74], [22, -90], [-18, -104], [-10, -122], [12, -134], [4, -154]], false, 0), 5) + ink(curve([[-34, 8], [30, -6], [44, -22], [-36, -40], [-30, -58], [30, -74], [22, -90], [-18, -104], [-10, -122], [12, -134], [4, -154]], false, 0), 3, C.cream) + put(0, -154, 1, O.athanor) + path('M-22-156-14-150-8-153M12-153 18-149 24-156', C.cream, 1); })();
  const blocks = [[100, 790, 122, 130], [300, 540, 90, 70], [88, 190, 96, 110], [345, 250, 66, 80], [52, 570, 66, 90], [204, 300, 50, 50], [168, 440, 56, 60], [344, 632, 66, 46], [370, 800, 46, 60], [346, 100, 62, 76]];
  return paper(C.redDark) + stack([[0, 470, 1, put(0, -470, 1, A.stream([[166, 482], [124, 506], [92, 512], [62, 530], [50, 556], [48, 590]]))], [0, 545, 1, put(0, -545, 1, A.rails([[298, 540], [304, 566], [330, 590], [372, 598], [420, 594]]))], far(-30, 440, 132, 62, .2), far(-30, 440, 204, 74, .3), far(-30, 440, 352, 72, .45), far(-30, 190, 440, 78, .6), far(190, 440, 452, 90, .6), far(-30, 440, 640, 84, .75), far(200, 440, 740, 88, .9), far(214, 440, 850, 96, 1), far(-30, 440, 948, 74, 1),
    ...scatter(44, 34, 100, 955, 40, blocks, () => rnd() < .62 ? A.pine(C.greenDark, rnd(34, 58)) : A.rock(rnd(14, 28), rnd(10, 20)), .7, .95).filter(([, y]) => rnd() < .56 && ![132, 204, 352, 446, 552, 640, 740, 850, 948].some(r => y > r - 52 && y < r + 3)),
    [300, 530, 1.9, bigPeak], [196, 552, 1, A.ridge(-24, 50, 40, 1, false)], [388, 548, 1, A.ridge(-34, 40, 46, 1, false)], [298, 534, 1.25, mine], [214, 566, .9, A.pine()], [188, 572, .7, A.pine()], [386, 566, .9, A.pine()], [230, 570, .8, A.rock(30, 18)], [246, 556, .95, A.pine()], [354, 556, 1.05, A.pine()], [366, 562, .8, A.house({ style: 'stone', roof: C.wood, smoke: true })],
    [94, 246, 1, summit], [344, 282, 1, A.abbey], [48, 574, .72, A.gorge], [168, 482, .92, A.falls], [368, 852, .95, A.giant], [20, 478, 1, L.goat], [40, 500, .8, L.goat, true], [360, 598, .9, A.oreCart], [262, 578, 1, L.miner(C.red)], [326, 588, 1, L.miner(C.blue), true], [222, 562, .9, A.crystal('#7fb0ae')], [384, 560, .8, A.crystal('#b88bb0')], [262, 706, .8, A.crystal('#7fb0ae')], [20, 612, .8, A.crystal('#b88bb0')], [232, 262, .95, A.scorched], [176, 318, .85, A.scorched], [212, 334, .7, A.scorched], [96, 812, .98, A.cave], [100, 822, .86, A.dragon()], [18, 858, .9, A.rock(44, 26)], [232, 826, .9, A.pine()], [196, 852, 1.2, A.rock(34, 24)], [180, 852, 1, L.traveller, true], [10, 856, 1, A.pine()]])
    + put(338, 660, .95, A.bones) + put(298, 488, .8, O.carved(4)) + put(330, 312, 1, A.mist(56)) + put(70, 262, 1, A.mist(62)) + put(330, 186, .8, A.mist(50));
};

// ---- 6. 天球 ----
const heaven = () => {
  const orbit = range(9, k => oval(290, 424, 92 + k * 30, 92 + k * 30)).join('');
  const link = (p: P[]) => ink(p.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(''), 1, C.goldLight, .75) + p.map(([x, y]) => put(x, y, 1, A.star(6))).join('');
  // 雲の切れ間にのぞく海と、そこへ落ちていく卵の火の粉
  const seaBelow = path(curve([[-44, -20], [-40, 4], [-20, 16], [14, 18], [38, 6], [46, -20], [20, -30], [-20, -30]], true), '#4f858a', 1.6) + ink('M-34-6q5-6 10 0t10 0 10 0 10 0 10 0 10 0M-24 3q5-6 10 0t10 0 10 0 10 0M-30-15q5-6 10 0t10 0 10 0 10 0 10 0', 1.3, C.cream) + put(0, 0, .7, L.foam(24));
  const arc: P[] = range(20, k => { const u = k / 19; return [140 + u * 188, 112 - 20 * Math.sin(u * 3) * (1 - u) - u * u * 60 - u * 4]; });
  const embers = arc.map(([x, y], k) => glow(9 + k * .3, .8, x, y) + path(oval(x + rnd(-2, 2), y + rnd(-3, 3), rnd(1.2, 2.6)), pick([C.goldLight, C.gold, '#e0662c']), .5)).join('');
  const sky: Item[] = scatter(33, 30, 14, 955, 30, [[96, 760, 74, 78], [290, 424, 104, 104], [90, 112, 92, 92], [344, 190, 44, 60]], () => A.star(rnd(2, 7), pick([4, 5, 8])), .8, 1.1);
  return paper('#0f1836') + ink(orbit, .9, C.gold, .4) + ink(range(60, k => { const t = k * Math.PI / 30; return `M${(290 + Math.cos(t) * 122).toFixed(1)} ${(424 + Math.sin(t) * 122).toFixed(1)}L${(290 + Math.cos(t) * 128).toFixed(1)} ${(424 + Math.sin(t) * 128).toFixed(1)}`; }).join(''), 1, C.gold, .6)
    + stack(sky) + link([[168, 706], [190, 690], [178, 668], [154, 654], [160, 630], [186, 618], [200, 596], [186, 578], [204, 570]]) + link([[176, 398], [166, 372], [180, 356], [172, 334], [152, 322]]) + link([[180, 356], [196, 338], [190, 316]]) + link([[166, 372], [146, 362]]) + link([[330, 586], [366, 622]]) + link([[366, 586], [330, 622]]) + link([[340, 664], [348, 604], [358, 664], [340, 664]])
    + put(98, 764, 1.3, A.moon) + put(130, 818, 1, L.traveller) + put(350, 232, .95, A.armillary()) + put(86, 112, 1, O.finale(66)) + embers + stack([[16, 880, 1, A.cloud()], [146, 868, .9, A.cloud()], [384, 706, 1, A.cloud()], [390, 900, 1.1, A.cloud()], [384, 284, .8, A.cloud()], [20, 300, .7, A.cloud()], [340, 540, .7, A.cloud()], [330, 16, 1, seaBelow], ...range(15, (k): Item => [k * 30 - 8, Math.sin(k * 1.1) * 13 - 3, rnd(.85, 1.25), A.cloud()] as Item).filter(([x]) => x < 292 || x > 366)]) + put(292, 14, .8, A.cloud()) + put(372, 16, .8, A.cloud());
};
const comet = path('M0-7Q-50-22-120-46-70-8-4 8Q-50 6-90 2-50 14 0 9Z', C.goldLight, 1) + ink('M-8-2Q-50-14-92-30M-8 3Q-44 0-70-4', .8) + A.star(17);

// sky: 下の色 → 途中 → 上の色。上の色は次の世界の下の色と同じにして、つながって見せる
// alive: ゆっくり動くもの [横, 縦, 倍率, 絵, 動き]
type Alive = [x: number, y: number, scale: number, art: string, how: string];
export const PLACES: { name: string; sky: string[]; art: () => string; alive: () => Alive[] }[] = [
  { name: words.worlds[0], sky: ['#1b2748', '#195476', '#258089', '#95c1a0'], art: sea, alive: () => [[92, 782, 1.25, put(0, 40, 1, A.ship() + put(-44, -40, .95, L.traveller) + put(0, 12, 1.7, A.splash)), 'bob slow'], [340, 88, .56, O.bird[0](), 'bob']] },
  { name: words.worlds[1], sky: ['#8f9160', '#829755', '#56845d', '#a3975a'], art: forest, alive: () => [[190, 640, .7, A.birds(3), 'drift'], [346, 82, .6, O.bird[1](), '']] },
  { name: words.worlds[2], sky: ['#a3975a', '#c0a860', '#cdb16c'], art: fields, alive: () => [[250, 399, 1.45, A.millSails, 'spin'], [344, 82, .62, O.bird[2](), 'bob']] },
  { name: words.worlds[3], sky: ['#cdb16c', '#cbae78', '#b99a72'], art: town, alive: () => [[84, 82, .92, O.bell, 'swing'], [84, 145, .8, clockFace, ''], [352, 97, .66, O.bird[3](), '']] },
  { name: words.worlds[4], sky: ['#b99a72', '#a67479', '#4a4a68'], art: peaks, alive: () => [[196, 112, .8, A.birds(3), 'drift slow'], [344, 88, .7, put(0, 0, 1, O.bird[4](), false, 8), 'bob']] },
  { name: words.worlds[5], sky: ['#4a4a68', '#312962', '#1b2748'], art: heaven, alive: () => [[290, 424, 1.42, A.rays(28, 34, 70), 'spin slow'], [290, 424, 1.42, A.sunFace + put(0, -25, .78, O.sigil(5)), ''], [112, 652, .6, comet, 'drift slow'], [46, 528, .62, A.wind(), 'drift slow'], [331, 38, .85, put(0, 0, 1, O.egg, false, 24), 'bob slow']] },
];

// 火の鳥が落とした羽根。[横, 縦, 傾き]
const TRAIL = [[[252, 214, 40], [190, 300, -30], [70, 622, 80]], [[276, 520, -20], [184, 296, 60], [40, 196, 80]], [[298, 330, 30], [52, 300, 75], [214, 500, -40]], [[60, 688, 60], [160, 300, -30], [236, 356, 20]], [[58, 796, 50], [252, 212, -25], [100, 176, 70]]];
const moving = (x: number, y: number, s: number, art: string, how: string, late = 0) => `<svg class="alive ${how}" viewBox="-130 -130 260 260" style="left:${x / 4}%;top:${y + UP}px;width:${260 * s}px;height:${260 * s}px;margin:${-130 * s}px;animation-delay:${-late}s">${art}</svg>`;
const cache: string[] = [];
const layer = (cls: string, top: number, height: number, style: string, inner = '') => `<div class="${cls}" style="top:${top}px;height:${height}px;${style}">${inner}</div>`;
// 明かりや霧は世界の配置を変えないよう、地形の乱数から切り離す
function atmosphere(n: number) {
  reseed(923 + n);
  const lights = (count: number, c: string, r: number) => range(count, () => {
    const x = rnd(6, 394), y = rnd(30, HEIGHT - 30);
    return Math.abs(x - roadX(y)) < 44 ? '' : glow(r, .68, x, y) + flare(x, y, rnd(1.2, 4), c);
  }).join('');
  if (n === 1) return lights(55, '#fff692', 13) + glow(53, .7, 92, 156);
  if (n === 2) return lights(34, '#fff9bb', 8);
  if (n === 3) return flat('M0 0H400V430H0Z', 'url(#town-dusk)') + lights(32, '#ffe399', 11);
  if (n === 4) return flat(range(160, () => oval(rnd(0, 400), rnd(10, 606), rnd(.5, 2))).join(''), '#fcfcff', .72);
  if (n === 5) return lights(50, '#ffedb0', 16);
  return '';
}
// k 番目の世界の絵。top は地図の上端からの位置
export function place(k: number, top: number): string {
  const n = k % PLACES.length, { art, alive } = PLACES[n];
  if (!cache[n]) {
    reseed(n * 101 + 7);
    const trail = (TRAIL[n] ?? []).map(([x, y, turn]) => put(x, y, 1, O.fallen(turn))).join('');
    const landscape = art(), movingArt = alive();
    cache[n] = `<svg viewBox="0 ${-UP} 400 ${UP + HEIGHT + DOWN}" preserveAspectRatio="none">${landscape}${atmosphere(n)}${trail}</svg>` + movingArt.map((a, i) => moving(...a, i * 1.7)).join('');
  }
  // 天から落ちた卵が海に浮かぶ。周を重ねるごとに孵っていく
  const lap = Math.floor(k / PLACES.length), extra = n ? '' : lap < 2 ? moving(358, 806, .8, lap ? O.cracked : O.egg, 'bob slow') : moving(150, 700, .9, O.chick, 'bob');
  return layer('place', top - UP, UP + HEIGHT + DOWN, '', cache[n] + extra);
}
// 地図全体。地の色をすべて敷き、絵は奥（上）の世界から手前へ重ね、最後に名札を置く
export function scenes(places: number, from = 0): string {
  const each = (f: (k: number, top: number) => string) => range(places, i => f(from + places - 1 - i, i * HEIGHT)).join('');
  return each((k, top) => layer('land', top, HEIGHT + 1, `background:linear-gradient(to top,${PLACES[k % PLACES.length].sky.join()})`)) + each(place)
    + each((k, top) => layer('name', top + 876, 70, '', `<svg viewBox="0 -40 400 70" preserveAspectRatio="xMinYMid meet">${put(78, 0, .92, A.banner(PLACES[k % PLACES.length].name))}</svg>`));
}
export const names = PLACES.map(p => p.name);
