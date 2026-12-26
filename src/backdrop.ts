// 問題の画面の背景。世界ごとの夜空と遠景が陣を囲み、足もとの地面は切れずに地の底まで続く
import { C, curve, flare, flat, glow, ink, tex, wash, oval, pick, puff, put, range, reseed, rnd, seg, type P } from './ink.ts';
import * as A from './scenery.ts';

const W = 390, H = 640;                                    // 空の絵の大きさ。下の端が地面の下の端にあたる
// 絵を一色の影にする
const shade = (art: string, f: string) => art.replace(/<(path|circle)[^>]*url\(#glow[^>]*>/g, '').replace(/fill="(?!none)[^"]*"/g, `fill="${f}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${f}"`).replace(/ opacity="[^"]*"/g, '');
const edge = (x: number) => Math.abs(x - W / 2) / (W / 2);  // 中央で0、両端で1。陣を囲むように、端ほど高くする
const lamps = (n: number, f: () => P) => range(n, () => { const [x, y] = f(); return glow(10, .65, x, y) + `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="3" height="4.500" rx="1" fill="#ffd27a" opacity="${rnd(.5, .95).toFixed(2)}"/>`; }).join('');

function pines(f: string, n: number, low: number, high: number): string {
  return flat(range(n, k => {
    const x = (k + rnd(.1, .9)) / n * W, h = low + (high - low) * edge(x) ** 1.6 + rnd(-10, 14), b = 640, t = 560 - h, w = 13 + h * .07;
    return `M${x} ${t}` + range(5, i => { const y = t + (i + 1) * (h + 40) / 5, r = w * (i + 1.400) / 5; return `L${x + r} ${y}L${x + r * .45} ${y - 3}`; }).join('') + `L${x} ${b}` + range(5, i => { const y = t + (5 - i) * (h + 40) / 5, r = w * (6.400 - i) / 5 * .86; return `L${x - r * .45} ${y - 3}L${x - r} ${y}`; }).slice(0, 5).join('') + 'Z';
  }).join(''), f);
}
const hills = (f: string, y: number, rise: number, waves: number) => { const p = rnd(0, 6); return flat(curve([[-20, 660], ...range(12, (k): P => { const x = -20 + k * 39; return [x, y - rise * edge(x) ** 1.5 + Math.sin(k * waves + p) * 9]; }), [430, 660]], false, 1) + 'Z', f); };
function crags(f: string, snow: string, n: number, low: number, high: number): string {
  return range(n, k => {
    const x = (k + .5) / n * (W + 80) - 40 + rnd(-10, 10), h = low + (high - low) * edge(x) ** 1.4 + rnd(-14, 18), t = 580 - h, w = h * .62 + 18, j = rnd(-6, 6);
    return flat(seg([[x - w, 660], [x - w * .42, t + h * .45], [x - w * .22, t + h * .3], [x + j, t], [x + w * .26, t + h * .34], [x + w * .5, t + h * .5], [x + w, 660]], true, 3), f)
      + flat(seg([[x - w * .2, t + h * .26], [x + j, t], [x + w * .23, t + h * .3], [x + w * .1, t + h * .22], [x + w * .02, t + h * .33], [x - w * .08, t + h * .2]], true, 1), snow, .55);
  }).join('');
}
const row = (arts: (() => string)[], f: string, y: number, n: number, k: number) => range(n, i => { const x = (i + .5) / n * W + rnd(-8, 8); return put(x, y - 34 * edge(x) ** 2, k * (1 + .35 * edge(x)), shade(pick(arts)(), f), rnd() < .5); }).join('');

// 灯台の岬。遠くの岩壁は青くかすませ、水際だけに白波を残す
function cape(): string {
  const coast = (points: P[], f: string) => flat(seg(points, true, 2), f);
  return coast([[-10, 452], [14, 464], [21, 496], [30, 502], [44, 559], [-10, 559]], '#21546a')
    + coast([[304, 560], [324, 528], [330, 525], [344, 494], [370, 493], [401, 559]], '#22566b')
    + coast([[-10, 505], [22, 512], [31, 530], [51, 535], [66, 559], [-10, 559]], '#173e57')
    + coast([[313, 559], [333, 530], [350, 521], [366, 528], [386, 510], [401, 559]], '#173e57')
    + flat('M-5 459L10 465 7 471 15 486 12 492 22 507 16 502 2 475ZM0 511L13 516 17 532 34 538 29 542 39 554H0ZM330 526L345 497 371 494 378 506 357 504 345 514 349 507 342 509ZM350 521L343 535 345 539 335 555H320L335 531ZM376 525L392 509V556H360Z', '#13324b')
    + flat('M4 463L13 465 17 482ZM21 496L30 502 33 518ZM31 530L50 534 59 548 46 539 39 540ZM343 495L363 493 355 497 342 500 333 516ZM345 523L332 535 338 526ZM383 514L389 510 385 522 377 530Z', '#568290', .8)
    + ink('M15 498L19 507M11 499L15 510M8 503L10 508M27 539L35 548M21 538L30 549M354 511L349 519M358 513L353 521M362 515L358 522M370 531L355 548M364 531L350 548M358 533L348 545', 1.2, '#102d44', .74)
    + put(359, 497, .82, shade(A.lighthouse, '#132f49'))
    + flat('M-10 390L359 443-10 467Z', '#ffe9a8', .16) + glow(36, 1, 359, 443) + flat(oval(359, 443, 3), '#fff3ba')
    + flat('M-10 553H400V660H-10Z', '#146678')
    + flat('M-5 553H113L52 557 79 560 9 561 42 565H-5ZM314 553H395V567L348 563 376 559Z', '#103854', .55)
    + ink('M-2 554Q7 550 13 553T31 553Q40 550 48 553T70 554M17 557H41M320 554Q325 550 330 553T352 553Q361 549 366 553T396 553M338 558H364M374 562H382', 1.2, '#91c4c2', .78)
    + range(9, k => flat(oval(292 + rnd(-10 - k * 3, 10 + k * 3), 556 + k * 4, rnd(8, 22), 1.3), '#cfeee6', .4)).join('')
    + range(3, k => ink(curve(range(14, (i): P => [i * 32 - 10, 574 + k * 12 + (i % 2 ? 3 : -3)]), false, 1), 1.4, '#4f97a0', .6)).join('');
}

type Mote = 'fly' | 'bubble' | 'fluff' | 'lantern' | 'snow' | 'glitter';
interface View { sky: [top: string, mid: string, low: string]; mote: Mote; figure: P[][]; art: () => string }
const VIEWS: View[] = [
  { sky: ['#0b1536', '#133558', '#2e96a0'], mote: 'bubble', figure: [[[0, -20], [0, 18]], [[-9, -10], [9, -10]], [[-17, 6], [-10, 16], [0, 18], [10, 16], [17, 6]]], art: cape },
  { sky: ['#0b1731', '#0b353e', '#518357'], mote: 'fly', figure: [[[0, 20], [0, -20], [-13, -4], [0, -8], [13, -4], [0, -20]], [[-13, 8], [0, 2], [13, 8]]], art: () => pines('#1d4540', 17, 34, 190) + pines('#16352f', 13, 8, 118) },
  { sky: ['#19153b', '#59305b', '#f18741'], mote: 'fluff', figure: [[[0, 20], [0, -18]], [[-10, -12], [0, -4], [10, -12]], [[-10, -2], [0, 6], [10, -2]], [[-5, -22], [0, -18], [5, -22]]], art: () => {
    const s = rnd() < .5 ? 1 : -1, x = s > 0 ? 348 : 42;
    return hills('#4b3554', 540, 92, 1.100) + put(x, 506, .95, shade(A.millBody, '#33284a')) + put(x, 448, .95, shade(A.millSails, '#33284a'), false, rnd(0, 80)) + lamps(2, () => [x + rnd(-6, 4), 482 + rnd(-8, 8)]) + hills('#3d2c49', 566, 66, .800) + range(3, k => put(W - x + s * k * 24, 508 + k * 13, .6, shade(A.oak(), '#33284a'))).join('') + hills('#4f3440', 590, 26, 1.400);
  } },
  { sky: ['#100e2c', '#382e68', '#ce7361'], mote: 'lantern', figure: [[[-12, 12], [-9, -8], [0, -16], [9, -8], [12, 12], [-12, 12]], [[0, -16], [0, -22]], [[0, 12], [0, 18]]], art: () =>
    put(rnd(20, 34), 560, .82, shade(A.belfry, '#2d2f5c')) + put(rnd(360, 372), 566, .72, shade(A.belfry, '#2d2f5c')) + row([() => A.house(), () => A.cityHall, () => A.gate], '#2d2f5c', 578, 8, .95) + lamps(16, () => { const x = rnd(0, W); return [x, 562 - 60 * edge(x) ** 2 + rnd(-16, 10)]; })
    + row([() => A.house(), () => A.inn(C.red)], '#25264c', 606, 7, .9) + lamps(14, () => { const x = rnd(0, W); return [x, 590 - 34 * edge(x) ** 2 + rnd(-10, 8)]; }) },
  { sky: ['#12142f', '#273359', '#987eaa'], mote: 'snow', figure: [[[0, -20], [0, 18]], [[-9, 8], [9, 8]], [[-3, 18], [3, 18]]], art: () => crags('#453f63', '#c9c3dc', 7, 40, 230) + crags('#322d4c', '#9d97b8', 6, 20, 120) },
  { sky: ['#100c2c', '#302067', '#9b72de'], mote: 'glitter', figure: [[[-15, 10], [-17, -10], [-7, 0], [0, -14], [7, 0], [17, -10], [15, 10], [-15, 10]]], art: () => {
    const bank = (f: string, n: number, y: number, up: number) => flat(range(n, k => { const x = k / (n - 1) * W; return puff(x, y - up * edge(x) ** 1.7 + rnd(-6, 6), rnd(38, 54), rnd(24, 34), 9); }).join('') + `M-20 ${y}H410V680H-20Z`, f);
    return ink([214, 246, 278].map(r => oval(195, 301, r)).join(''), 1, '#a9a4ea', .35) + [[214, 3.9], [246, 2.4], [278, 5.5], [246, .6]].map(([r, a]) => flat(oval(195 + Math.cos(a) * r, 301 + Math.sin(a) * r, 5), '#ffe39a', .8)).join('') + put(28, 520, .5, shade(A.belfry, '#47479a')) + put(366, 500, .62, shade(A.abbey, '#47479a')) + bank('#47479a', 8, 556, 56) + bank('#3a3a85', 7, 594, 34);
  } },
];

// ---- 地の底 ----
// 埋まっているのは、くすんだ色の石と金物と骨だけ。夜の土になじむよう、線も暗くする
const DIM = '#130f16', BONE = '#978e78', PALE = '#aaa189', OLD = '#6d6656', STONE = '#5c5961', IRON = '#59606a', RUST = '#6b4a3b', PIT = '#0d0a10';
const cut = (d: string, f: string, w = 1.5) => `<path d="${d}" fill="${f}" stroke="${DIM}" stroke-width="${w}"/>`, scratch = (d: string, w = 1.1, c = DIM) => ink(d, w, c);
const limb = (d: string, w = 4) => scratch(d, w + 2.4) + scratch(d, w, BONE);          // 骨の棒
const skull = cut('M-14-4Q-15-20 1-20 16-20 15-4 15 3 10 6L9 13H-7L-8 7Q-14 4-14-4Z', BONE) + flat('M2-19Q15-19 14-4 14 2 10 5 9-8 2-19Z', OLD, .55) + flat(oval(-6, -3, 4.200, 4.800) + oval(6, -3, 4.200, 4.800) + 'M0 2L-2.500 7H2.500Z', PIT) + scratch('M-4 9V13M0 9V13M4 9V13M-9-17L-6-12-9-9', 1.200);
const jawless = put(0, 3, 1, skull, false, 14) + limb('M-24 13L-13 9', 3);
const crossed = limb('M-19-6L19 15M19-6L-19 15', 4) + flat([[-20, -8], [-21, -4], [20, 17], [21, 13], [20, -8], [21, -4], [-20, 17], [-21, 13]].map(([x, y]) => oval(x, y, 3)).join(''), BONE) + put(0, -3, .8, skull);
const ribs = limb('M-27 0Q0-7 27 1', 4) + range(5, k => { const x = -19 + k * 9.500, h = 19 - Math.abs(k - 1.800) * 2.600; return limb(`M${x}-3Q${x - 9} ${h * .5} ${x + 3} ${h}`, 2.700); }).join('');
const hand = limb('M1 24L0 8M6 24L5 8', 3) + range(4, k => limb(`M${-4 + k * 3.600} 6L${-9 + k * 6}-5L${-8 + k * 5.600 + (k % 2 ? 2 : -2)}-15`, 2.300)).join('') + limb('M-4 7L-14 2-16-4', 2.300) + cut('M-7 3Q1-1 10 4L8 11H-4Z', BONE, 1.200);
const coffin = cut('M-26-5L-17-12H22L28-7V8L22 13H-17L-26 6Z', '#463730') + scratch('M-24 1H27M-17-12V13M22-12V13', 1) + scratch('M-6-6V7M-11-2H-1', 2.600, IRON) + flat('M8-12L12-3 9 3 16 13H22V-12Z', PIT, .9) + limb('M12 8L20-2', 2.200);
const beast = cut('M-26 5Q-25-9-8-13 8-17 20-9 27-3 24 3L12 5 4 11-14 13Q-24 13-26 5Z', BONE) + flat(oval(9, -5, 5, 4.200) + oval(-20, 3, 2.200, 1.700), PIT) + cut('M15-11Q22-24 34-22 25-16 23-6Z', OLD, 1.300) + cut('M-22 12L-20 19-17 13-14 19-11 13-8 18-5 12Z', PALE, 1);
const crystals = (f: string, g: string) => cut('M-19 14L-22 2-16-6-10 2-9 14Z', g) + cut('M9 14L8 0 15-9 21-1 19 14Z', g) + cut('M-10 14L-11-10-1-23 9-11 9 14Z', f) + flat('M-1-23L9-11 9 14H1L0-8Z', DIM, .3) + scratch('M-11-10L0-8 9-11M0-8L1 14', 1) + scratch('M-8-8L-7 9', 1.400, '#c9cbe0');
const vein = (f: string) => cut(puff(0, 0, 21, 14, 8), STONE) + scratch('M-15 3L-7-4 1 2 9-6 16-1', 4.500) + scratch('M-15 3L-7-4 1 2 9-6 16-1', 2.400, f) + scratch('M-6 9l5-2M8 7l4 2', 1);
const urn = cut('M-7-17H7L5-11Q17-5 14 6 11 16 0 16-11 16-14 6-17-5-5-11Z', '#6a4b40') + scratch('M-13-2Q0 3 13-2M-14 3Q0 8 14 3', 1.200) + flat('M4-11L8-3 4 2 10 9 14 5Q17-5 5-11Z', PIT, .85);
const sword = put(0, 0, 1, cut('M-2.600-6H2.600V22L0 28-2.600 22Z', IRON, 1.200) + cut('M-10-9H10V-5H-10Z', RUST, 1.200) + cut('M-1.800-20H1.800V-9H-1.800Z', '#40322c', 1) + cut(oval(0, -22, 3), RUST, 1.100) + scratch('M0-4V20', .8), false, 58);
const helm = cut('M-15 12V-4Q-15-19 0-19T15-4V12L6 15V1H-6V15Z', IRON) + flat('M-6 1H6V14L0 16-6 14Z', PIT) + scratch('M0-19V1M-14-3H-6M6-3H14', 1.300) + put(0, 8, .42, skull);
const chain = range(6, k => scratch(oval(-24 + k * 9.500, Math.sin(k * 1.300) * 5, 6, k % 2 ? 2 : 4), 4) + scratch(oval(-24 + k * 9.500, Math.sin(k * 1.300) * 5, 6, k % 2 ? 2 : 4), 2, IRON)).join('');
const stele = cut('M-13 17V-8Q-13-19 0-19 14-19 13-7V17Z', STONE) + scratch('M-6-8H6M0-13V4M-7 4H7M-6 10L0 7 6 10M10-14L5-6 9 0', 1.600);
const idol = cut('M-19 15Q-22-8-13-16 0-22 13-16 22-8 19 15Z', STONE) + flat('M-13-4H-3V1H-13ZM3-4H13V1H3Z', PIT) + scratch('M0-5L-4 6H3M-8 10H8M-15-8Q-8-12-2-8M2-8Q8-12 15-8M12-15L9-9 13-5', 1.500);
// 海底の錨。左右の爪と、切れて軸に巻きついた綱
const anchor = cut('M-2-14H2L3 13Q11 12 15 6L11 5 21-2 22 10 19 8Q14 18 4 19L0 22-4 19Q-14 18-19 8L-22 10-21-2-11 5-15 6Q-11 12-3 13Z', IRON)
  + cut('M-12-10H12L13-6-13-5Z', RUST) + scratch('M-9-10V-5M9-10V-6', 1.5)
  + scratch(oval(0, -17, 4.5), 5) + scratch(oval(0, -17, 4.5), 2.4, IRON)
  + scratch('M-20 5V0L-15 4M1-4V10M5 16Q11 15 16 9M-3-18Q-3-21 1-20', 1, PALE)
  + scratch('M-3-16C-19-20-19-2-4 0S8 8 1 9-9 16-7 20', 4)
  + scratch('M-3-16C-19-20-19-2-4 0S8 8 1 9-9 16-7 20', 1.9, '#a7855c');
// 帆が裂け、舷側の板が抜け落ちた難破船
const wreck = scratch('M-23 4Q-12 1-5-13Q3 0 23-1M10-8L19 1', 1.2)
  + cut('M-4 6L-8-20-5-18-4-21 0 6ZM7 6L9-10 12-9 10 6Z', RUST)
  + cut('M-17-10L3-16Q5-11 2-6L-1-9-2-4-5-8-10-2-10-6-15-1Q-13-7-17-10Z', BONE, 1.2)
  + scratch('M-19-10L4-17', 3) + scratch('M-19-10L4-17', 1, RUST)
  + cut('M-29-2L-17 1-15 4-7 5-3 12-2 8 3 14 4 6 16 3 18-2 27-5Q25 12 17 15L-14 18Q-25 15-29-2Z', '#754e38')
  + flat('M-22 11L-10 13-7 10-4 15 8 13 23 9 17 15-14 18Z', '#483433')
  + scratch('M-26 2L-19 4-17 7-9 8M6 8L18 5 20 1 26-1M-17 12L-13 17M-7 14L-6 18M17 11L15 15', 1.2)
  + flat(oval(-21, 7, 1.6) + oval(-14, 10, 1.6) + oval(13, 9, 1.6) + oval(20, 7, 1.6), PIT)
  + scratch('M-26 0L-18 2M6 6L15 4M19 0L25-3M-12 14L-8 14', .9, PALE);
const orb = cut(oval(0, 0, 15), '#4a4866') + flat('M4-14Q15-10 15 0 14 12 3 15 11 2 4-14Z', DIM, .45) + scratch('M-9-3L-2 1-5 8M-2 1L5-5 4-11', 1.300) + scratch('M-23 8Q0 17 23-8', 4) + scratch('M-23 8Q0 17 23-8', 2, '#7d7690');
const stone = () => flat(puff(0, 0, rnd(6, 11), rnd(4, 7), 6), '#0003');
const BLUE = () => crystals('#4a6580', '#3a4d66'), VIOLET = () => crystals('#5d4d78', '#493d60'), GREEN = () => crystals('#476b60', '#37534d'), RED = () => crystals('#74434a', '#58353d');
// ピロより前に火の鳥を追った、見習いたちの名残
const cap = cut('M-19-14Q-16-18-10-20L-9-25Q-11-36 1-41Q13-46 17-38Q8-39 11-32L14-22 13-19Q21-17 21-14Q6-8-19-14Z', '#6e4038')
  + flat('M-17-14Q-4-16 11-16L18-14Q1-10-17-14M13-20L5-22 7-24Q0-25-2-31L5-29Q9-34 7-37L14-39Q8-37 11-31Z', '#412a31')
  + scratch('M-8-27Q-9-37 3-40L10-40M-4-29L-1-27', 1, '#b6754d')
  + scratch('M-17-14Q-9-16 8-15M-2-34Q1-38 5-37M4-32L6-30M6-33L8-31', .5)
  + cut('M-9-24Q2-20 13-24L14-20Q4-16-10-20Z', '#815634', .9)
  + scratch('M-8-23Q2-20 12-23', .65, '#c99854')
  + cut('M-7-22Q-19-24-20-40Q-14-39-11-33L-11-31-9-32Q-6-28-7-22Z', '#94815b', .9)
  + flat('M-20-39Q-12-33-7-22Q-18-26-20-39Z', '#655343')
  + scratch('M-7-21L-17-36M-12-28L-16-30M-10-27L-10-30', .55)
  + cut('M-4-22L-1-26 2-22-1-18Z', '#c29a54', .9) + cut(oval(-1, -22, 1.4, 1.9), '#376362', .55);
const capped = skull + put(1, 0, 1, cap);
const grasp = put(-1, -14, 1, cut('M0 0Q-9-10-4-27 7-14 2 0Z', '#7a5a42', 1.200) + scratch('M0 2L-2-21', 1), false, 24) + hand;
const lamp = cut('M-8 12V-6L0-14 8-6V12Z', IRON) + flat('M-4 9V-4H4V9Z', PIT) + scratch('M0-14V-19M-10 12H10M0-4V9', 1.800, RUST);
export const BONES = { skull, ribs, crossed, cap, capped, grasp };
type Thing = [art: () => string, size: number];
// odd は骨など不気味なもの、plain は石や金物。shore は海の砂浜の側
interface Deep { tone: [string, string]; odd: Thing[]; plain: Thing[]; shore?: Thing[] }
const low = (art: string, y: number, k: number) => put(0, y, k, art);   // 背の高いものは、地面から出ないように沈める
const DEEPS: Deep[] = [
  { tone: ['#183f52', '#0a1a28'], odd: [[() => low(cap, 16, .9), 1], [() => wreck, 1.150], [() => crossed, .95], [() => beast, .95]], plain: [[() => anchor, 1], [GREEN, .95], [() => urn, .95]], shore: [[() => skull, 1], [() => ribs, .95], [() => urn, .95], [() => hand, 1], [() => chain, .9]] },
  { tone: ['#2b2a1f', '#12100e'], odd: [[() => low(grasp, 9, .84), 1.050], [() => low(capped, 11, .8), .95], [() => skull, 1], [() => hand, 1.050], [() => ribs, 1], [() => jawless, .95], [() => beast, .95]], plain: [[() => stele, .95], [GREEN, .95], [() => vein('#6f7a55'), .95], [() => sword, .95]] },
  { tone: ['#3a2b1c', '#19120e'], odd: [[() => low(capped, 11, .8), .95], [() => lamp, 1], [() => hand, 1.050], [() => coffin, 1], [() => skull, 1], [() => crossed, .95], [() => ribs, 1]], plain: [[() => urn, 1], [() => sword, 1], [() => helm, 1], [() => vein('#8a6a3a'), .95]] },
  { tone: ['#382f2a', '#171214'], odd: [[() => low(capped, 11, .8), .95], [() => lamp, 1], [() => coffin, 1.050], [() => skull, 1], [() => crossed, 1], [() => hand, 1.050], [() => helm, 1]], plain: [[() => chain, .95], [() => urn, .95], [() => stele, 1], [RED, .95]] },
  { tone: ['#2e272f', '#121016'], odd: [[() => low(capped, 11, .8), .95], [() => low(grasp, 9, .84), 1], [() => beast, 1.100], [() => ribs, 1.050], [() => skull, 1], [() => helm, 1]], plain: [[BLUE, 1], [VIOLET, 1], [RED, .95], [() => vein('#8a7440'), 1]] },
  { tone: ['#232750', '#0e0d22'], odd: [[() => low(capped, 11, .8), .95], [() => low(grasp, 9, .84), 1], [() => lamp, 1], [() => idol, 1], [() => skull, .95], [() => hand, 1.050], [() => ribs, 1]], plain: [[() => orb, 1], [VIOLET, 1], [BLUE, 1], [() => stele, .95]] },
];
function deep(world: number, near: string): string {
  const { tone, odd, plain, shore } = DEEPS[world], bags = [[...odd], [...plain]], beach = [...shore ?? []], first = Math.floor(rnd() * 2), slots = [38, 114, 196, 276, 352];
  const band = (y: number, o: number) => flat(curve([[-20, y], ...range(9, (k): P => [k * 50 - 5, y + rnd(-6, 6)]), [420, y]], false, 1) + 'V900H-30Z', tone[1], o);
  // 骨と石を、かわるがわる埋める
  const items = slots.map((x, k) => { if (k === 2 && shore) return ''; const from = shore && k < 2 ? beach : bags[(k + first) % 2], [art, s] = from.splice(Math.floor(rnd() * from.length), 1)[0]; return put(x + rnd(-8, 8), rnd(33, 38), s, art(), rnd() < .5, rnd(-9, 9)); }).join('');
  const lower = range(6, k => put(rnd(14, 376), 330 + k * 40, rnd(.8, 1.100), pick([...odd, ...plain])[0]())).join('');
  // 海だけは、砂浜がそのまま沖へ深くなっていく
  const sand = world ? '' : flat('M-20-2H206Q236 34 300 52T410 92V900H-20Z', 'url(#shore)') + flat('M-20 30Q80 24 170 52T410 128V900H-20Z', '#453c2f') + flat('M-20 84Q160 80 410 190V900H-20Z', '#2c2724');
  return `<defs><linearGradient id="deep" x2="0" y2="1"><stop stop-color="${world ? near : '#2f5a66'}"/><stop offset=".07" stop-color="${tone[0]}"/><stop offset=".6" stop-color="${tone[1]}"/></linearGradient><linearGradient id="shore" gradientUnits="userSpaceOnUse" x2="0" y2="70"><stop stop-color="#a08a58"/><stop offset="1" stop-color="#51462f"/></linearGradient></defs><path d="M-20-2H410V900H-20Z" fill="url(#deep)"/>`
    + (world ? band(58, .35) + band(112, .4) + band(240, .5) : sand) + (world === 5 ? '' : range(20, () => put(rnd(0, W), rnd(12, 90), 1, stone())).join('')) + tex('M0 1H390V850H0Z', 'grain', .8)
    + `<g opacity=".78">${items}${lower}</g>` + flat(range(52, () => oval(rnd(0, 390), rnd(6, 90), rnd(.5, 2.4), .9)).join(''), '#e7bc85', .29);   // 土に半ば沈ませる
}

// 盤面の手前には描かず、周りにだけ光と細かい星を入れる
function starlight(world: number) {
  const light = ['#44e7f3', '#4deaac', '#ffa14d', '#fa7757', '#8fffe6', '#cf93ff'][world];
  const dust = range(220, () => {
    const x = rnd(0, W), y = rnd(0, 538);
    return Math.hypot(x - 195, y - 301) > 177 ? oval(x, y, rnd(.25, .9)) : '';
  }).join('');
  const stream = 'M-20 153Q62 41 193 144T410 111V244Q300 154 178 192T-20 239Z';
  return `<defs><radialGradient id="afterglow"><stop stop-color="${light}" stop-opacity=".45"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
    ${wash('curtain', [light + '00', light + '30', light + '00'])}</defs>`
    + flat(oval(203, 555, 305, 196), 'url(#afterglow)') + flat(stream, 'url(#curtain)')
    + flat(dust, '#f6edd2', .84) + range(16, k => {
      const x = k % 2 ? rnd(10, 69) : rnd(322, 378), y = rnd(45, 500);
      return glow(9, .35, x, y) + flare(x, y, rnd(1.8, 4));
    }).join('');
}
// 場所ごとに地平線のシルエットと光源を変える
function horizon(world: number) {
  switch (world) {
    case 0:
      return glow(54, .74, 292, 525) + flat(oval(292, 525, 18), '#ffdb90')
        + flat('M0 534Q57 516 99 539T230 541Q320 519 390 545V584H0Z', '#18435e')
        + put(82, 554, .32, shade(A.ship(), '#10304b'));
    case 1:
      return flat('M-20 402L118 478 0 447ZM390 363L198 542 390 427ZM390 460L250 535 390 478Z', '#8dfae0', .09)
        + range(8, k => put(4 + k * 53, 581, 1.25, shade(A.pine('#295151', 56 + k * 59 % 92), '#286058'))).join('');
    case 2:
      return glow(102, .75, 190, 537) + flat(oval(190, 537, 38), '#ffa15d', .88)
        + ink('M76 542Q146 526 246 539T402 507M-4 491Q51 464 108 489', 2, '#ffb775', .42);
    case 3:
      return glow(82, .86, 300, 474) + flat('M312 445A33 33 0 1 0 326 498A30 30 0 0 1 312 445Z', '#ffdd9e')
        + range(6, k => put(k * 69 + 24, 562, .52 + .12 * (k % 3), shade(A.abbey, '#494068'))).join('');
    case 4:
      return flat('M0 350Q58 452 149 464T390 327V440Q301 510 147 507T0 463Z', 'url(#curtain)')
        + ink('M0 447Q157 587 390 400', 1.6, '#8affdb', .46);
    default:
      return glow(110, .88, 264, 522) + put(264, 522, .76, A.rays(20, 34, 78)) + put(264, 522, .76, A.sunFace);
  }
}

export function backdrop(no: number, world: number, near: string): string {
  reseed(no * 53 + 7);
  const { sky, mote, figure, art } = VIEWS[world], s = rnd() < .5 ? 1 : -1;
  const free = (): P => { for (;;) { const x = rnd(4, W - 4), y = rnd(6, 500); if (Math.hypot(x - 195, y - 301) > 184) return [x, y]; } };   // 陣の外
  const stars = range(54, () => { const [x, y] = free(); return flat(oval(x, y, rnd(.6, 1.500)), '#fff4d6', rnd(.35, .9)); }).join('');
  const sign = put(s > 0 ? 356 : 34, rnd(150, 162), 1.050, ink(figure.map(l => 'M' + l.map(p => p.join(' ')).join('L')).join(''), 1, '#ffe9b8', .5) + flat(figure.flat().map(([x, y]) => oval(x, y, 1.900)).join(''), '#fff4d6', .95), false, s * 9);
  const high = mote === 'fly' || mote === 'bubble' ? 330 : 40;
  const motes = range(mote === 'snow' ? 14 : 9, k => { const x = k % 3 === 2 ? rnd(8, 92) : k % 2 ? rnd(0, 15) : rnd(85, 98); return `<i class="${mote}" style="left:${x.toFixed(1)}%;top:${(rnd(high, 575) / H * 100).toFixed(1)}%;animation-delay:${-rnd(0, 14).toFixed(1)}s;scale:${rnd(.7, 1.200).toFixed(2)}"></i>`; }).join('');
  const scenery = art(), soil = deep(world, near);
  return `<div class="view"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset=".92" stop-color="${sky[2]}"/></linearGradient></defs><path d="M-200-600H600V700H-200Z" fill="${sky[0]}"/><path d="M-200 0H600V700H-200Z" fill="url(#dusk)"/>${starlight(world)}${stars}${sign}${horizon(world)}${scenery}</svg>${motes}</div><div class="soil"><svg viewBox="0 0 ${W} 860" preserveAspectRatio="xMidYMin slice">${soil}</svg></div>`;
}
