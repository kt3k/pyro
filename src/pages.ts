// 物語の挿絵。1枚は横360、縦420。文は locales の tale、筋書きは docs/story.md
import { BONES } from './backdrop.ts';
import { sprite } from './elements.ts';
import { figure } from './hero.ts';
import { C, INK, curve, flare, flat, glow, ink, oval, path, put, range, reseed, rnd, seg, tex, type P } from './ink.ts';
import * as F from './life.ts';
import * as O from './lore.ts';
import { elder, hooded } from './master.ts';
import * as A from './scenery.ts';
import { candle, logs, pot, room } from './title.ts';

export const W = 360, H = 420;
const ALL = `M0 0H${W}V${H}H0Z`;
// 上から下への色の移り変わり
const sky = (...c: string[]) => `<defs><linearGradient id="air-${c[0].slice(1)}" x2="0" y2="1">${c.map((f, k) => `<stop offset="${k / (c.length - 1)}" stop-color="${f}"/>`).join('')}</linearGradient></defs><path d="${ALL}" fill="url(#air-${c[0].slice(1)})"/>`;
const stars = (n: number, to: number) => flat(range(n, () => oval(rnd(6, W - 6), rnd(6, to), rnd(.6, 1.7))).join(''), '#fff3cf', .8);
const night = (o: number, f = '#0e1230') => flat(ALL, f, o);
// 別の絵（svg）を、足もとを (x, y) に合わせて置く。h は高さ
const stand = (svg: string, x: number, y: number, h: number, flip = false, turn = 0, [vw, vh, fx, fy] = [80, 100, .5, .96]) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${flip ? -1 : 1} 1)">${svg.replace('<svg ', `<svg x="${-h * vw / vh * fx}" y="${-h * fy}" width="${h * vw / vh}" height="${h}" overflow="visible" `)}</g>`;
const pyro = (x: number, y: number, h: number, flip = false, turn = 0) => stand(figure, x, y, h, flip, turn);
const master = (x: number, y: number, h: number, flip = false) => stand(hooded, x, y, h, flip, 0, [110, 104, .4, 1]);
const gem = (v: number, x: number, y: number, s: number, turn = 0) => glow(s * .9, .8, x, y) + stand(sprite(v), x, y, s, false, turn, [80, 80, .5, .5]);
const sway = (art: string, how = 'bob') => `<g class="${how}">${art}</g>`;
const road = (pts: P[], w: number) => ink(curve(pts), w + 5, '#1a1420') + ink(curve(pts), w, '#c7a873');
const sea = (y: number, f: string) => flat(`M0 ${y}H${W}V${H}H0Z`, f) + ink(range(26, () => { const x = rnd(0, W), t = rnd(y + 8, H); return `M${x} ${t}q6-5 12 0t12 0`; }).join(''), 1.3, '#cfe6dc', .4);

// 見開きの飾り罫。余白が狭いときは上下とも省く
const leaves = 'M7 0Q26 15 51 0T86 0Q94 9 80 10Q68 7 78 2M40 4Q49-9 57-9M33 6Q37 13 48 12M90 0H119';
export const flourish = `<svg viewBox="-130 -19 260 38" aria-hidden="true">${[-1, 1].map(s => put(0, 0, 1,
  ink(leaves, 1.4, '#884121') + flat('M18 4Q14-7 30 0Q28 5 18 4M35 4Q27-8 40-13Q42-4 35 4M54-6Q60-17 71-12Q66-6 54-6M55 8Q62 0 68 10Q60 13 55 8M96 0L103-5 110 0 103 5Z', '#bc852f')
  + flat(oval(124, 0, 2.2), '#83322a'), s < 0)).join('')}
${path('M0-17L10 0 0 17-10 0Z', C.red, 1.2)}${flare(0, 0, 7)}</svg>`;
const frame = tex(ALL, 'grain', .38) + flat(ALL, 'url(#plate-shade)')
  + ink('M7 7H353V413H7Z', 1, '#ffde93', .74)
  + [[7, 7, 0], [353, 7, 90], [353, 413, 180], [7, 413, 270]].map(([x, y, a]) =>
    put(x, y, 1, flat('M-7-7H43Q10 0 0 43L-7 43Z', '#231427')
      + ink('M0 38Q3 9 22 9C36 9 26 22 20 16M38 0Q9 3 9 22C9 36 22 26 16 20', 1.5, '#f1b65c')
      + path('M-4 3L3-4 10 3 3 10Z', 'url(#leaf-gold)') + flat(oval(3, 3, 2.5), C.red), false, a)).join('');
const sparks = (n: number, y0: number, h: number) => range(n, k => {
  const x = (k * 107 + 36) % W, y = y0 + (k * 83 + 32) % h;
  return k % 5 ? flat(oval(x, y, .55 + k % 3 * .45), '#ffedbd', .78)
    : glow(12, .45, x, y) + flare(x, y, 3 + k % 5);
}).join('');
const grove = (top: number) => range(14, k => put(k * 30 - 10, top + k * 19 % 26, 1.3, A.pine('#13363a', 50 + k * 47 % 82))).join('');
const wake = (x: number, y: number) => put(x, y, 1, ink('M-104-3Q-84 4-44 0T5 0 56-1 103-3M-82 4Q-55 9-34 5M23 6Q34 1 90 4', 2, '#d1fbec', .76));
const shell = (x: number, y: number, s: number) => put(x, y, s, path('M0 0Q-24-16-9-22Q-4-30 3-24Q15-24 16-13Z', '#d98164', 1.6)
  + ink('M0-2L-10-20M0-1L-4-23M1-2L4-23M4-4L11-19', 1.3, '#ffe2b0'));
// 海流になびく昆布。重なる葉ほど暗くする
const kelp = (x: number, y: number, s: number, flip: boolean, tilt = 0) => put(x, y, s,
  flat('M-3 0C-5-44 15-47 1-84Q-4-91-1-113C-18-78 5-78 0-54Q-9-31-3 0M1 0C7-42 37-51 19-95C23-74 10-78 13-55Q-2-31 1 0Z', '#1e4946')
  + path('M0 0Q10-32-3-54C-17-74 5-84-16-120C-6-86-28-91-16-59Q2-36 0 0Z', '#327362', 1.2)
  + path('M-3 0C12-48 34-23 35-77C30-53 3-61-3 0Z', '#40725b', 1.2)
  + path('M-1 0Q-31-16-25-64C-17-33-1-35-1 0Z', '#2e6054', 1.2)
  + ink('M0-14Q2-45-10-59C-20-78-4-85-14-111M1-9Q9-38 22-45L31-56M-5-9Q-19-27-20-44', 1.2, '#8db189', .65), flip, tilt);
const dust = (y: number, c: string) => flat(range(92, k => oval((k * 57) % W, y + (k * 73) % (H - y), 1 + k % 4, .8 + k % 2)).join(''), c, .42);
const burst = () => range(36, k => put(179, 244, 1,
  flat(`M0-24L${k % 7 + 3} ${-175 - (k * 41 % 100)}L-7-152Z`, k % 2 ? '#fff9dc' : '#ffab28', .55),
  false, -76 + 4.25 * k)).join('');

const PAGES: (() => string)[] = [
  // 0 大釜の爆発
  () => `<g transform="translate(.600 -214) scale(.92)">${room().replace(/(id="|url\(#)(wall|floor|workshop-sky|gloom|pane)/g, '$1tale-$2') /* 隠れたタイトル画面の柄を指さないように */}${logs()}${pot()}${flat(oval(195, 490, 126, 25), '#fff8dc')}${flat('M84 482L-60 150H450L306 482Z', '#ffe9a8', .5)}${flat('M126 482L70 150H320L264 482Z', '#fffbe8', .6)}<g opacity=".4">${put(195, 480, 2.4, A.rays(26, 52, 130))}</g></g>`
    + burst() + ([[6, 60, 84, -20], [11, 122, 40, 14], [20, 300, 66, 24], [3, 318, 156, -12], [14, 44, 182, 30], [22, 246, 26, 8]] as const).map(([v, x, y, t]) => gem(v, x, y, 52, t)).join('') + sparks(90, 0, 230) + pyro(159, 105, 149, false, 152),
  // 1 孵った鳥が夜空へ
  () => sky('#0d1233', '#26295c', '#6a4f78') + stars(60, 300) + glow(140, .95, 300, 80) + put(302, 86, 1.42, A.moon) + range(7, k => put(20 + k * 54, 428 + k % 2 * 8, 1.500, A.house({ h: 20 + k % 3 * 5 }))).join('') + night(.5)
    + glow(90, .9, 178, 356) + put(178, 432, 2, A.house({ w: 30, lit: true })) + ink(curve([[178, 330], [150, 290], [120, 262], [150, 226]]), 9, '#ffd66b', .35) + ink(curve([[178, 330], [150, 290], [120, 262], [150, 226]]), 3, '#fff3c4', .8)
    + range(9, k => put(172 + rnd(-46, 46), 330 - k * 11, .9, path('M-6 4L-2-6 7-1 3 5Z', '#f3b94e', 1.3), false, k * 47)).join('') + sparks(86, 0, 300) + put(191, 170, 1.65, O.flyer(), false, -14),
  // 2 元素が散らばる
  () => sky('#151a42', '#3a3d74', '#7a6a80') + stars(40, 180) + sparks(48, 0, 190) + put(74, 300, 1.700, A.peak(60, 90, C.stone, true)) + put(300, 296, 1.500, A.peak(70, 80, C.stone, true)) + flat('M0 290Q90 262 190 286T360 274V420H0Z', '#4c5a3c') + put(196, 306, .72, A.cathedral()) + range(5, k => put(18 + k * 24, 330 + k % 2 * 9, 1, A.pine())).join('')
    + flat('M0 350Q110 322 230 344T360 332V420H0Z', '#8a7440') + put(290, 366, 1.100, A.house()) + put(326, 380, 1, A.house({ roof: C.blue })) + sea(384, '#2b5a68') + put(86, 400, .9, A.ship()) + night(.38)
    + ([[1, 58, 104, 46], [10, 130, 58, 40], [19, 214, 112, 50], [5, 296, 60, 42], [13, 326, 170, 46], [24, 112, 196, 48], [7, 236, 222, 40], [16, 40, 250, 38], [21, 176, 300, 34]] as const).map(([v, x, y, s], k) => { const dx = (x - 180) * .32, c = `M${x} ${y}Q${x - dx * .6} ${y - 40} ${x - dx * 1.6} ${y - 74}`; return ink(c, 9, '#fff3c4', .16) + ink(c, 2.600, '#fff3c4', .5) + gem(v, x, y, s, k * 23); }).join(''),
  // 3 旅立ち。うしろから、灯がひとつついてくる
  () => sky('#121a40', '#34406e', '#8a7a86') + stars(50, 200) + glow(160, 1, 247, 102) + sparks(64, 0, 196) + put(259, 100, 1.72, A.moon) + grove(264) + flat('M0 250Q100 214 210 244T360 226V420H0Z', '#33503f') + range(6, k => put(20 + k * 66, 262 + k % 2 * 10, 1.100, A.pine())).join('') + flat('M0 300Q150 270 360 300V420H0Z', '#4a5c38')
    + A.grass(100, 0, W, 308, 420, '#96ad5a') + A.flowers(44, 0, W, 320, 412) + road([[250, 236], [222, 262], [262, 292], [160, 330], [190, 430]], 22) + night(.25) + put(300, 298, 1.300, O.fallen(30)) + put(47, 304, 1.8, F.traveller) + glow(32, .8, 65, 272) + flat(oval(149, 398, 64, 9), INK, .6) + pyro(158, 398, 178) + put(276, 398, 1.900, O.fallen(-30)),
  // 4 海の底の帽子
  () => sky('#6f9a96', '#2f6a78', '#0f2c42', '#0a1a28') + flat(`M0 0H${W}V120H0Z`, '#26345c') + sparks(24, 0, 104) + put(315, 47, .82, A.moon) + flat('M0 116Q45 104 90 116T180 116 270 116 360 116V138H0Z', '#7fb0a8') + put(178, 124, 1, sway(pyro(-2, -14, 84) + put(2, -2, 2.300, A.boat), 'bob slow'))
    + wake(178, 131) + ink(range(30, k => oval(21 + k * 73 % 326, 146 + k * 47 % 202, k % 4 + 1)).join(''), 1, '#c7fff4', .52)
    + range(4, k => flat(`M${70 + k * 60} 128L${30 + k * 84} 380H${84 + k * 84}L${96 + k * 60} 128Z`, '#cfeee6', .07)).join('') + put(74, 196, 2, A.fish(C.red)) + put(292, 236, 1.700, A.fish(C.gold), true) + put(119, 229, 1.400, A.fish(C.gold), false, -8)
    + flat('M0 372Q110 344 220 366T360 356V420H0Z', '#5d5340') + kelp(36, 388, 1.06, false, -9) + kelp(322, 392, 1.15, true, 5)
    + flat(oval(187, 366, 78, 9), '#1b1722', .55) + dust(370, C.paper) + shell(51, 389, .85) + shell(265, 404, .58) + put(84, 384, 1.700, BONES.ribs, false, -8) + glow(96, .55, 196, 330) + put(196, 412, 3.800, BONES.cap, false, -6) + put(300, 392, 1.500, BONES.skull, true, 14),
  // 5 森の骨の手
  () => sky('#0f1c22', '#1f3a34', '#40583a') + grove(248) + range(8, k => put(10 + k * 50, 262 + k % 3 * 8, 1.900, A.pine())).join('') + night(.45, '#0c1a1c') + put(40, 330, 1.900, A.deadOak) + put(262, 272, 1.150, F.traveller) + flat('M0 300Q120 276 240 296T360 288V420H0Z', '#2f3524') + flat('M0 352Q140 326 360 350V420H0Z', '#1d1a14')
    + sparks(48, 64, 262) + dust(360, C.stoneDark) + put(32, 386, 2, A.fern) + put(324, 379, 1.7, A.fern) + A.grass(40, 0, W, 306, 344, '#6a7a48', .7) + glow(110, .7, 168, 290) + put(172, 356, 4, BONES.grasp) + put(58, 396, 1.500, BONES.crossed) + put(318, 398, 1.300, BONES.skull, true, 12) + pyro(302, 356, 128, true),
  // 6 村人の話
  () => sky('#2a2450', '#7a4d62', '#d08a54') + glow(150, .9, 140, 180) + flat(oval(140, 180, 53), C.goldLight) + sparks(24, 0, 126) + put(266, 86, .9, O.flyer(), true, 8) + put(66, 250, 1.500, A.millBody) + put(66, 160, 1.500, A.millSails) + flat('M0 246Q120 222 240 244T360 234V420H0Z', '#8a6a34') + put(300, 268, 1.700, A.house({ thatch: true })) + flat('M0 288Q150 268 360 286V420H0Z', '#b8923f')
    + tex('M0 288Q150 268 360 286V420H0Z', 'hatch', .5) + A.grass(85, 0, W, 300, 416, C.goldLight) + put(30, 330, 2, A.sheaf) + put(330, 326, 2, A.hay) + put(74, 392, 3.700, F.reaper(C.blueDark)) + put(136, 400, 3.900, F.folk()) + put(196, 380, 3.300, F.monk) + pyro(286, 402, 152, true) + put(322, 252, .9, F.traveller, true),
  // 7 鐘の塔の本
  () => sky('#1c1722', '#2f2732', '#17121c') + tex(ALL, 'brick', .8) + flat('M118 150V74Q118 18 180 8 242 18 242 74V150Z', '#1c2350') + ink('M118 150V74Q118 18 180 8 242 18 242 74V150Z', 7, '#4a4250') + sparks(30, 0, 150) + put(180, 6, 3.500, O.bell) + glow(130, .8, 40, 226) + glow(120, .7, 326, 232)
    + pyro(180, 258, 168) + path('M0 372H360V420H0Z', '#4a3324', 2) + tex('M0 372H360V420H0Z', 'plank') + put(34, 372, 2.700, candle(44)) + put(330, 372, 2.700, candle(38))
    + path('M58 394L74 222Q134 200 180 228 226 200 286 222L302 394Q232 372 180 396 128 372 58 394Z', '#7a3b32', 2.500) + path('M68 382L82 214Q138 194 180 222V386Q130 364 68 382Z', '#e6d6aa', 1.800) + path('M292 382L278 214Q222 194 180 222V386Q230 364 292 382Z', '#dccb9c', 1.800)
    + `<text x="130" y="252" text-anchor="middle" font-family="Pirata One,Grenze Gotisch,serif" font-size="34" fill="#7d4a34" transform="rotate(-2 130 252)">Pyro</text>`
    + ink(range(6, k => `M${90 - k * 1.500} ${276 + k * 16}q8-6 16 0t16 0 16 0 14 0`).join('') + range(8, k => `M${200 + k * .6} ${236 + k * 16}q8-6 16 0t16 0 16 0 ${8 + k % 3 * 6} 0`).join(''), 1.800, '#6d5a48', .75) + ink('M180 224V384', 1.600, INK, .6) + put(244, 363, 1.4, O.sigil(4)) + path('M178 368L169 414 178 409 186 416 187 368Z', C.red),
  // 8 峰の上の師匠
  () => sky('#10142f', '#3a3557', '#8a6470') + stars(60, 210) + put(56, 92, 1.600, A.moon) + put(40, 330, 2.600, A.peak(60, 84, C.stone, true)) + put(330, 340, 2.200, A.peak(60, 84, C.stone, true)) + night(.25) + flat(oval(180, 396, 260, 60), '#d9d4ec', .2)
    + sparks(28, 0, 140) + glow(130, .8, 180, 130) + master(238, 238, 190, true) + path(seg([[70, 430], [104, 330], [150, 276], [176, 222], [300, 214], [318, 290], [350, 340], [370, 430]]), '#6b5f72', 2) + tex(seg([[70, 430], [104, 330], [150, 276], [176, 222], [300, 214], [318, 290], [350, 340], [370, 430]]), 'hatch') + path(seg([[150, 276], [176, 222], [300, 214], [312, 262], [286, 244], [262, 268], [236, 242], [206, 264], [184, 250]]), '#efeaf6', 1.800)
    + put(278, 351, .84, O.carved(4)) + put(251, 387, 1.6, A.mist(70)) + pyro(62, 408, 132) + flat(range(40, () => oval(rnd(0, W), rnd(0, H), rnd(1, 2.600))).join(''), '#fff', .7),
  // 9 天の炉と、地の骨
  () => sky('#15133c', '#33337a', '#6d64ac') + stars(80, 260) + sparks(64, 0, 306) + put(180, 128, 3.200, A.rays(28, 34, 70)) + put(180, 262, 3, O.athanor) + put(180, 119, 1.43, O.firebird()) + range(6, k => put(10 + k * 70, 286 + k % 2 * 12, 1.700, A.cloud())).join('')
    + flat('M0 312Q90 298 180 310T360 304V420H0Z', '#2a1e1c') + flat('M0 340Q120 326 360 338V420H0Z', '#191210') + dust(344, C.wood) + put(44, 368, 1.700, BONES.capped, false, -10) + put(112, 384, 1.600, BONES.ribs) + put(186, 356, 1.700, BONES.grasp, false, 8) + put(250, 386, 1.600, BONES.crossed) + put(316, 370, 1.800, BONES.capped, true, 12) + put(182, 408, 1.300, BONES.skull, true, -20),
  // 10 古い帽子をかぶった師匠
  () => sky('#0d0b1e', '#231f44', '#3a3060') + stars(30, 160) + sparks(36, 0, 310) + glow(210, .9, 176, 268) + range(6, k => put(6 + k * 72, 414 + k % 2 * 8, 1.900, A.cloud())).join('') + stand(elder, 246, 392, 318, true) + pyro(74, 394, 196),
  // 11 千年の旅
  () => sky('#1b1838', '#5b3f5e', '#c98a5c') + sparks(42, 0, 247) + ink(oval(180, 206, 146, 160), 1, C.goldLight, .44) + range(9, k => { const a = Math.PI * (1 - (k + .5) / 9), x = 180 + Math.cos(a) * 146, y = 206 - Math.sin(a) * 160, w = Math.cos(k / 8 * Math.PI * 2); return flat(oval(x, y, 15), '#f4e6b8') + (k === 4 ? '' : flat(oval(x + (k < 4 ? -1 : 1) * (4 + 11 * (1 + w) / 2 * -.2 + 5), y, 14.500), '#4a3a5a')); }).join('')
    + glow(110, .9, 180, 236) + flat(oval(180, 270, 60), '#ffe2a0') + flat('M0 292Q180 258 360 292V420H0Z', '#4a3340') + stand(elder, 180, 324, 142, true) + flat('M0 330Q180 300 360 334V420H0Z', '#2a1e2c') + range(5, k => put([34, 82, 282, 326, 130][k], [330, 356, 352, 326, 394][k], [1.100, 1.500, 1.500, 1.100, 1.900][k], path('M-11 0V-20Q0-32 11-20V0Z', C.stone, 1.500) + put(0, -14, .62, BONES.cap))).join('')
    + range(9, k => flat(oval(214 + k * 12 + k * k * .8, 322 + k * 9, 3 + k * .3, 1.500 + k * .2), '#150f18', .7)).join('') ,
  // 12 鳥は卵に
  () => sky('#15133c', '#3b3480', '#8a78b8') + stars(60, 260) + sparks(74, 0, 325) + put(180, 190, 3.600, A.rays(24, 34, 62)) + glow(190, 1, 180, 190) + ink(range(3, k => oval(180, 190, 74 + k * 17)).join(''), 1.300, '#ffe9a8', .5) + sway(put(180, 196, 3.300, O.egg), 'bob slow')
    + range(7, k => { const a = k * .9 + .3; return put(180 + Math.cos(a) * (112 + k % 2 * 26), 190 + Math.sin(a) * 112, 1.200, O.fallen(k * 50)); }).join('') + range(7, k => put(k * 60, 404 + k % 2 * 10, 2, A.cloud())).join('') + pyro(74, 396, 150) + stand(elder, 294, 396, 158, true),
  // 13 卵を追って
  () => sky('#1b1f52', '#4a4f8c', '#c98a78', '#2f6a78') + stars(40, 150) + sparks(62, 0, 318) + sea(340, '#2b5a68') + put(286, 372, 1.300, A.ship()) + put(60, 366, 1.200, A.lighthouse) + [[118, 66], [40, 84], [186, 52]].map(([x, y]) => put(x, y, 2.200, A.cloud())).join('') + stand(elder, 63, 87, 72)
    + ink('M96 60Q190 120 236 262', 34, '#ffd66b', .22) + ink('M110 74Q190 130 236 262', 16, '#ffe9a8', .5) + put(238, 268, 2.300, O.egg, false, 24) + pyro(168, 214, 128, false, 58) + put(236, 366, 2.200, ink([14, 22, 31].map(r => oval(0, 0, r, r * .28)).join(''), 1.300, '#ffe9a8', .8)),
  // 14 めぐる旅
  () => sky('#131636', '#2f3468', '#584a78') + stars(70, H) + sparks(40, 0, 410) + ink(oval(180, 214, 158), 1.6, C.goldLight, .65) + ink(oval(180, 214, 128), 24, '#1a1420') + ink(oval(180, 214, 128), 17, '#c7a873') + ink(oval(180, 214, 128), 2, '#f0b93a', .9) + glow(120, .8, 180, 214)
    + ([[180, 366, .5, A.ship()], [64, 306, 1.200, A.pine()], [62, 166, 2, A.sheaf], [298, 166, .4, A.cathedral()], [298, 306, .8, A.peak(44, 62, C.stone, true)]] as const).map(([x, y, s, a]) => flat(oval(x, y - 14, 34), '#2a2450') + ink(oval(x, y - 14, 34), 3, '#d9c08a') + put(x, y, s, a)).join('')
    + put(180, 110, 1.26, O.flyer()) + put(222, 376, 1.200, O.egg, false, 12) + pyro(180, 264, 112),
  // 15 鳥をつかまえてしまったら。頭巾をかぶり、灯に鳥の火を宿して、終わりのない道へ
  () => sky('#0b0d22', '#1c2148', '#3f3a5c') + stars(70, 230) + put(286, 92, 1.7, A.moon) + put(60, 262, 2.1, A.peak(60, 84, C.stone, true)) + put(318, 262, 1.8, A.peak(60, 84, C.stone, true)) + flat('M0 258Q120 236 220 252T360 244V420H0Z', '#24304a') + night(.3)
    + road([[196, 246], [214, 262], [176, 286], [230, 322], [150, 368], [196, 440]], 26) + range(5, k => put([52, 96, 300, 330, 268][k], [300, 344, 308, 372, 278][k], [.9, 1.3, 1, 1.5, .7][k], path('M-11 0V-20Q0-32 11-20V0Z', C.stoneDark, 1.5) + put(0, -14, .62, BONES.cap))).join('')
    + glow(120, .9, 126, 262) + sparks(18, 200, 120) + master(196, 392, 206, true) + put(262, 404, 1.5, O.fallen(24)) + put(64, 398, 1.7, O.fallen(-34)) + put(318, 336, 1.1, O.fallen(60)),
];
const cache: string[] = [];
export function page(n: number): string {
  if (!cache[n]) { reseed(n * 71 + 5); cache[n] = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${PAGES[n]()}${frame}</svg>`; }
  return cache[n];
}
