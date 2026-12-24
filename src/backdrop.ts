// 問題の画面の背景。世界ごとの夜空と遠景が陣を囲み、足もとの地面は切れずに地の底まで続く
import { C, INK, curve, flat, ink, oval, path, pick, puff, put, range, reseed, rnd, seg, type P } from './ink.ts';
import * as L from './life.ts';
import * as O from './lore.ts';
import * as A from './scenery.ts';

const W = 390, H = 640;                                    // 空の絵の大きさ。下の端が地面の下の端にあたる
// 絵を一色の影にする
const shade = (art: string, f: string) => art.replace(/<(path|circle)[^>]*url\(#glow[^>]*>/g, '').replace(/fill="(?!none)[^"]*"/g, `fill="${f}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${f}"`).replace(/ opacity="[^"]*"/g, '');
const edge = (x: number) => Math.abs(x - W / 2) / (W / 2);  // 中央で0、両端で1。陣を囲むように、端ほど高くする
const lamps = (n: number, f: () => P) => range(n, () => { const [x, y] = f(); return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="3" height="4.500" rx="1" fill="#ffd27a" opacity="${rnd(.5, .95).toFixed(2)}"/>`; }).join('');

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

type Mote = 'fly' | 'bubble' | 'fluff' | 'lantern' | 'snow' | 'glitter';
interface View { sky: [top: string, mid: string, low: string]; mote: Mote; figure: P[][]; art: () => string }
const VIEWS: View[] = [
  { sky: ['#10243d', '#17485f', '#2f7680'], mote: 'bubble', figure: [[[0, -20], [0, 18]], [[-9, -10], [9, -10]], [[-17, 6], [-10, 16], [0, 18], [10, 16], [17, 6]]], art: () => {
    const rock = (x: number, w: number, h: number, f: string) => flat(seg([[x - w, 640], [x - w * .8, 600 - h * .5], [x - w * .35, 600 - h], [x + w * .3, 600 - h * .92], [x + w * .7, 600 - h * .4], [x + w, 640]], true, 4), f);
    return rock(6, 44, 150, '#1d5063') + rock(388, 50, 176, '#1d5063') + rock(44, 26, 74, '#1a4659') + rock(340, 28, 84, '#1a4659') + put(385, 428, .5, shade(A.lighthouse, '#1d5063')) + flat('M385 398L-10 330V384Z', '#ffe9a8', .1) + flat('M-10 566H400V660H-10Z', '#225f70')
      + range(9, k => flat(oval(195 + rnd(-14 - k * 6, 14 + k * 6), 570 + k * 5, rnd(8, 22), 1.300), '#cfeee6', .4)).join('') + range(3, k => ink(curve(range(14, (i): P => [i * 32 - 10, 574 + k * 12 + (i % 2 ? 3 : -3)]), false, 1), 1.400, '#4f97a0', .6)).join('');
  } },
  { sky: ['#101f26', '#1c3f3a', '#4a6a40'], mote: 'fly', figure: [[[0, 20], [0, -20], [-13, -4], [0, -8], [13, -4], [0, -20]], [[-13, 8], [0, 2], [13, 8]]], art: () => pines('#1d4540', 17, 34, 190) + pines('#16352f', 13, 8, 118) },
  { sky: ['#201c3c', '#53375a', '#a8653f'], mote: 'fluff', figure: [[[0, 20], [0, -18]], [[-10, -12], [0, -4], [10, -12]], [[-10, -2], [0, 6], [10, -2]], [[-5, -22], [0, -18], [5, -22]]], art: () => {
    const s = rnd() < .5 ? 1 : -1, x = s > 0 ? 348 : 42;
    return hills('#4b3554', 540, 92, 1.100) + put(x, 474, .95, shade(A.millBody, '#33284a')) + put(x, 414, .95, shade(A.millSails, '#33284a'), false, rnd(0, 80)) + lamps(2, () => [x + rnd(-6, 4), 452 + rnd(-8, 8)]) + hills('#3d2c49', 566, 66, .800) + range(3, k => put(W - x + s * k * 24, 508 + k * 13, .6, shade(A.oak(), '#33284a'))).join('') + hills('#4f3440', 590, 26, 1.400);
  } },
  { sky: ['#161b3c', '#39396a', '#8d6156'], mote: 'lantern', figure: [[[-12, 12], [-9, -8], [0, -16], [9, -8], [12, 12], [-12, 12]], [[0, -16], [0, -22]], [[0, 12], [0, 18]]], art: () =>
    put(rnd(20, 34), 560, .82, shade(A.belfry, '#2d2f5c')) + put(rnd(360, 372), 566, .72, shade(A.belfry, '#2d2f5c')) + row([() => A.house(), () => A.cityHall, () => A.gate], '#2d2f5c', 578, 8, .95) + lamps(16, () => { const x = rnd(0, W); return [x, 562 - 60 * edge(x) ** 2 + rnd(-16, 10)]; })
    + row([() => A.house(), () => A.inn(C.red)], '#25264c', 606, 7, .9) + lamps(14, () => { const x = rnd(0, W); return [x, 590 - 34 * edge(x) ** 2 + rnd(-10, 8)]; }) },
  { sky: ['#15172f', '#3a3557', '#7d5a68'], mote: 'snow', figure: [[[0, -20], [0, 18]], [[-9, 8], [9, 8]], [[-3, 18], [3, 18]]], art: () => crags('#453f63', '#c9c3dc', 7, 40, 230) + crags('#322d4c', '#9d97b8', 6, 20, 120) },
  { sky: ['#15133c', '#33337a', '#6d64ac'], mote: 'glitter', figure: [[[-15, 10], [-17, -10], [-7, 0], [0, -14], [7, 0], [17, -10], [15, 10], [-15, 10]]], art: () => {
    const bank = (f: string, n: number, y: number, up: number) => flat(range(n, k => { const x = k / (n - 1) * W; return puff(x, y - up * edge(x) ** 1.7 + rnd(-6, 6), rnd(38, 54), rnd(24, 34), 9); }).join('') + `M-20 ${y}H410V680H-20Z`, f);
    return ink([214, 246, 278].map(r => oval(195, 301, r)).join(''), 1, '#a9a4ea', .35) + [[214, 3.9], [246, 2.4], [278, 5.5], [246, .6]].map(([r, a]) => flat(oval(195 + Math.cos(a) * r, 301 + Math.sin(a) * r, 5), '#ffe39a', .8)).join('') + put(28, 520, .5, shade(A.belfry, '#47479a')) + put(366, 500, .62, shade(A.abbey, '#47479a')) + bank('#47479a', 8, 556, 56) + bank('#3a3a85', 7, 594, 34);
  } },
];

// ---- 地の底 ----
const mole = path('M-20 14Q-22-12-4-14 16-14 19 4 21 14 14 15Z', '#5b4a50', 1.500) + path(oval(20, 3, 5, 4), '#e39a94', 1.300) + ink('M8-3l4 1M14 8l9 2M14 10l8 5', 1.200) + path('M2 8Q10 6 13 13L8 18 3 16-2 17Z', '#e3b39a', 1.200);
const burrow = (x: string) => flat(oval(0, 2, 33, 21), '#0008') + x;
const worm = path('M-16 4Q-10-8-4 2T8 2 18-6', 'none', 7) + ink('M-16 4Q-10-8-4 2T8 2 18-6', 4.600, '#d98a80') + ink('M15-5h.800', 1.800);
const carrot = path('M-8-10Q0-14 8-10 6 8 0 24-6 8-8-10Z', '#dd7a34', 1.500) + ink('M-5-2h5M1 6h4M-3 12h3', 1.100) + ink('M0-12Q-8-20-9-27M0-12V-28M0-12Q8-20 9-26', 2.400, '#6f8d4a');
const turnip = path('M0-12Q17-14 16 0 14 11 0 13-14 11-16 0-17-14 0-12Z', '#e6d7c0', 1.500) + flat('M-15-3Q-15-12 0-11 15-12 15-3 0 3-15-3Z', '#a5527a', .85) + ink('M0 13Q-1 19 2 25', 1.400) + ink('M0-12Q-8-18-10-27M0-12Q1-20 0-28M0-12Q8-18 10-26', 2.600, '#6f8d4a');
const barrel = path('M-13-15Q0-18 13-15 18 0 13 15 0 18-13 15-18 0-13-15Z', C.wood, 1.500) + ink('M-15-7Q0-10 15-7M-15 7Q0 10 15 7', 3) + ink('M-5-16V16M5-16V16', .9);
const chest = path('M-18-2V14H18V-2Z', C.wood, 1.500) + path('M-18-2Q-18-15 0-15 18-15 18-2Z', C.woodDark, 1.500) + path('M-15-2Q-8-9 0-6T15-2Z', C.gold, 1.200) + path('M-4-3H4V5H-4Z', C.gold, 1.200) + ink('M-11-13V13M11-13V13', 1.600, C.gold);
const weed = (h: number) => ink(curve(range(6, (k): P => [k % 2 ? 5 : -4, 16 - k * h / 5]), false, 1), 5, INK) + ink(curve(range(6, (k): P => [k % 2 ? 5 : -4, 16 - k * h / 5]), false, 0), 3, '#4f9a72');
const shroom = path('M-4 14Q-3 4-5-1H5Q3 4 5 14Z', C.cream, 1.300) + path('M-15 0Q-13-15 0-15 13-15 15 0 0 4-15 0Z', C.red, 1.500) + flat(oval(-6, -7, 2.500) + oval(4, -9, 3) + oval(8, -3, 2), C.cream);
const vault = flat('M-28 22V-2Q-28-22 0-22T28-2V22Z', '#0009') + ink('M-28 22V-2Q-28-22 0-22T28-2V22', 3, '#b8a07c');
const gem = (f: string) => A.crystal(f), stone = () => flat(puff(0, 0, rnd(6, 11), rnd(4, 7), 6), '#0003');
const shell = path('M0 12Q-20 6-15-8-8-17 0-14 8-17 15-8 20 6 0 12Z', '#e8c3a4', 1.500) + ink('M0 11V-13M0 11Q-8 0-9-13M0 11Q8 0 9-13M0 11Q-14 2-15-5M0 11Q14 2 15-5', 1.100);
const star = path(seg(range(10, (k): P => { const r = k % 2 ? 6 : 14, a = k * Math.PI / 5 - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), true, 0), C.gold, 1.300);
type Thing = [art: () => string, size: number, hang?: boolean];
interface Deep { tone: [string, string]; things: Thing[]; shore?: Thing[] }   // shore は海の砂浜の側
const DEEPS: Deep[] = [
  { tone: ['#25607a', '#0e2436'], things: [[() => A.fish(C.red), 1.1], [() => A.fish(C.gold), .95], [() => weed(40), 1], [() => L.kraken(), .4], [() => A.fish(C.blue), 1.200]], shore: [[() => chest, 1], [() => shell, 1], [() => A.bones, .42], [() => O.egg, .85]] },
  { tone: ['#3f3a26', '#1c1812'], things: [[() => burrow(mole), .95], [() => worm, .9], [() => shroom, .95], [() => A.bones, .46], [() => burrow(put(0, 6, .8, L.hound())), 1], [() => O.egg, .9]] },
  { tone: ['#5e4522', '#2a1d12'], things: [[() => carrot, 1, true], [() => turnip, 1, true], [() => burrow(mole), .95], [() => worm, .9], [() => carrot, .85, true], [() => chest, .9]] },
  { tone: ['#5a4a38', '#241d1c'], things: [[() => vault + put(0, 6, .9, barrel), 1], [() => vault + put(0, 6, .85, chest), 1], [() => A.bones, .46], [() => barrel, .95], [() => vault + put(0, 20, .95, L.monk), 1], [() => worm, .8]] },
  { tone: ['#40363c', '#1a161e'], things: [[() => gem(C.blue), 1.100], [() => gem(C.red), 1], [() => put(0, 14, 1.200, A.oreCart), 1], [() => vault + put(0, 20, 1, L.miner(C.ochre)), 1], [() => A.bones, .5], [() => O.egg, .95]] },
  { tone: ['#2c3462', '#12112e'], things: [[() => star, 1], [() => put(0, 0, .4, A.moon), 1], [() => A.cloud(), .7], [() => star, .7], [() => gem(C.gold), 1], [() => O.ripples, .5]] },
];
function deep(world: number, near: string): string {
  const { tone, things, shore } = DEEPS[world], bag = [...things], beach = [...shore ?? []], slots = [38, 114, 196, 276, 352];
  const band = (y: number, o: number) => flat(curve([[-20, y], ...range(9, (k): P => [k * 50 - 5, y + rnd(-6, 6)]), [420, y]], false, 1) + 'V900H-30Z', tone[1], o);
  const items = slots.map((x, k) => { if (k === 2 && (shore || rnd() < .3)) return ''; const from = shore && k < 2 ? beach : bag, [art, s, hang] = from.splice(Math.floor(rnd() * from.length), 1)[0]; return put(x + rnd(-9, 9), hang ? 25 : rnd(33, 41), s, art(), !hang && rnd() < .5, hang ? rnd(-6, 6) : 0); }).join('');
  const lower = range(5, k => put(rnd(14, 376), 330 + k * 46, rnd(.7, 1.100), pick([stone, () => gem(C.blue), () => O.egg, stone])())).join('');
  // 海だけは、砂浜がそのまま沖へ深くなっていく
  const sand = world ? '' : flat('M-20-2H208Q236 34 300 52T410 92V900H-20Z', '#7d6c48') + flat('M-20 30Q80 24 170 52T410 128V900H-20Z', '#5f5239') + flat('M-20 84Q160 80 410 190V900H-20Z', '#3a342c');
  return `<defs><linearGradient id="deep" x2="0" y2="1"><stop stop-color="${world ? near : tone[0]}"/><stop offset=".09" stop-color="${tone[0]}"/><stop offset=".6" stop-color="${tone[1]}"/></linearGradient></defs><path d="M-20-2H410V900H-20Z" fill="url(#deep)"/>`
    + (world ? band(58, .35) + band(112, .4) + band(240, .5) : sand) + (world === 5 ? '' : range(16, () => put(rnd(0, W), rnd(12, 90), 1, stone())).join('')) + items + lower;
}

export function backdrop(no: number, world: number, near: string): string {
  reseed(no * 53 + 7);
  const { sky, mote, figure, art } = VIEWS[world], s = rnd() < .5 ? 1 : -1;
  const free = (): P => { for (;;) { const x = rnd(4, W - 4), y = rnd(6, 500); if (Math.hypot(x - 195, y - 301) > 184) return [x, y]; } };   // 陣の外
  const stars = range(54, () => { const [x, y] = free(); return flat(oval(x, y, rnd(.6, 1.500)), '#fff4d6', rnd(.35, .9)); }).join('');
  const sign = put(s > 0 ? 356 : 34, rnd(150, 162), 1.050, ink(figure.map(l => 'M' + l.map(p => p.join(' ')).join('L')).join(''), 1, '#ffe9b8', .5) + flat(figure.flat().map(([x, y]) => oval(x, y, 1.900)).join(''), '#fff4d6', .95), false, s * 9);
  const high = mote === 'fly' || mote === 'bubble' ? 330 : 40;
  const motes = range(mote === 'snow' ? 14 : 9, k => { const x = k % 3 === 2 ? rnd(8, 92) : k % 2 ? rnd(0, 15) : rnd(85, 98); return `<i class="${mote}" style="left:${x.toFixed(1)}%;top:${(rnd(high, 575) / H * 100).toFixed(1)}%;animation-delay:${-rnd(0, 14).toFixed(1)}s;scale:${rnd(.7, 1.200).toFixed(2)}"></i>`; }).join('');
  return `<div class="view"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset=".92" stop-color="${sky[2]}"/></linearGradient></defs><path d="M-200-600H600V700H-200Z" fill="${sky[0]}"/><path d="M-200 0H600V700H-200Z" fill="url(#dusk)"/>${stars}${sign}${art()}</svg>${motes}</div><div class="soil"><svg viewBox="0 0 ${W} 860" preserveAspectRatio="xMidYMin slice">${deep(world, near)}</svg></div>`;
}
