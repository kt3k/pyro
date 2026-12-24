// 地図を貫く物語の絵。旅人は火の鳥を追って海から天へ登り、鳥は天で燃えて卵になり、また海へ落ちる
import { C, INK, curve, flat, glow, ink, oval, path, put, range, rnd, seg, tex, tube, type P } from './ink.ts';

const FIRE = ['#8c2f1f', '#b8452b', '#d9752f', '#eda73c', '#f6dc8c'];
const feather = (x: number, y: number, turn: number, len: number, w: number, f: string) => put(x, y, 1, path(`M0 0Q${w} ${-len * .5} ${w * .3} ${-len}Q${-w} ${-len * .6} 0 0Z`, f, .9) + ink(`M0 0Q${w * .3} ${-len * .5} ${w * .25} ${-len * .85}`, .6), false, turn);
const plume = (p: P[], f: string) => path(tube(p, [2.500, 2, 1.500, 1], 22), f, 1) + put(p[p.length - 1][0], p[p.length - 1][1], 1, path(oval(0, 0, 5, 6), FIRE[3], 1) + path(oval(0, 0, 2.600, 3.200), C.blue, .7));
export function firebird(): string {
  const wing = (s: number) => range(8, k => feather(s * (5 + k * 3.600), -6 - k * 2.200, s * (118 - k * 14), 34 + k * 2.500 - (k > 5 ? (k - 5) * 4 : 0), 7, FIRE[k % 2 ? 1 : 2])).join('') + range(6, k => feather(s * (4 + k * 4), -7 - k * 2.600, s * (100 - k * 13), 19, 6, FIRE[3])).join('') + ink(`M${s * 3}-7Q${s * 18}-22 ${s * 34}-22`, 3.4) + ink(`M${s * 3}-7Q${s * 18}-22 ${s * 34}-22`, 1.8, FIRE[4]);
  return glow(84, .9)
    + plume([[-2, 14], [-14, 34], [-10, 56], [-28, 74]], FIRE[1]) + plume([[2, 14], [12, 36], [6, 58], [20, 80]], FIRE[1]) + plume([[0, 14], [2, 40], [-10, 66], [-4, 96]], FIRE[2])
    + wing(-1) + wing(1) + path('M0 20Q-10 6-7-8-5-20 0-24 6-20 7-8 10 6 0 20Z', FIRE[2], 1.6) + tex('M0 18Q-9 6-6-8 6-8 6-8 9 6 0 18Z', 'scale', .8)
    + path('M-5-20Q-7-32 2-34 8-33 7-28L15-31 7-23Q5-18 0-16Z', FIRE[3], 1.4) + ink('M2-28h1.500', 1.8) + ink('M0-34Q-4-42-9-42M2-34Q1-43-2-47M4-34Q6-41 5-46', 1.5, FIRE[1])
    + range(6, () => { const x = rnd(-44, 44), y = rnd(34, 96); return path(`M${x} ${y}q3 4 0 8q-3-4 0-8Z`, FIRE[4], .6); }).join('');
}
// 背景に紛れないよう、輪郭を明るく縁取る
const rim = (art: string) => `<g stroke="${C.cream}" stroke-width="5">${art.replace(/<path[^>]*url\([^>]*>/g, '').replace(/ stroke="[^"]*" stroke-width="[^"]*"/g, '')}</g>` + art;
const headRight = (x: number, y: number, f = FIRE[3]) => put(x, y, 1, path('M-6 4Q-8-7 1-9 7-8 7-3L15-1 6 3Q4 8-1 9Z', f, 1.4) + ink('M1-3h1.600', 1.9) + ink('M-1-9Q-5-17-11-16M1-9Q0-18-4-21M3-9Q5-16 3-21', 1.6, FIRE[1]));
const plumes = (list: P[][]) => list.map((p, k) => plume(p, FIRE[k % 2 + 1])).join('');
// 低く滑るように飛ぶ
const glide = () => plumes([[[-14, 2], [-36, 10], [-56, 4], [-78, 14]], [[-14, 0], [-38, -2], [-58, -10], [-82, -4]], [[-14, 4], [-32, 18], [-52, 20], [-66, 32]]]) + range(7, k => feather(-6 + k * 2.4, -4, -64 + k * 13, 46 - Math.abs(k - 2) * 3, 7, FIRE[k % 2 ? 1 : 2])).join('')
  + path(tube([[-16, 2], [-2, 1], [12, -4], [20, -13], [25, -17]], [2, 8, 7, 4, 4], 24), FIRE[2], 1.6) + tex(tube([[-12, 3], [0, 3], [12, -2]], [2, 6, 5], 14), 'scale', .8) + range(5, k => feather(-2 + k * 2.6, -2, -58 + k * 15, 25, 6, FIRE[3])).join('') + headRight(28, -19);
// 枝で羽を休め、こちらを振り返る
const perch = () => ink('M-52 34Q-20 22 10 27T60 16M22 26Q34 36 50 38M-26 27Q-34 16-46 14', 7) + ink('M-52 34Q-20 22 10 27T60 16M22 26Q34 36 50 38M-26 27Q-34 16-46 14', 4.4, C.wood)
  + plumes([[[-6, 20], [-18, 42], [-12, 64], [-30, 84]], [[0, 22], [-2, 48], [8, 68], [0, 92]], [[-10, 18], [-30, 34], [-34, 54], [-50, 66]]]) + path('M-14 22Q-24 0-8-16 6-24 14-12 18 8 2 26-6 30-14 22Z', FIRE[2], 1.7) + tex('M4-16Q16-8 13 4 10 16 2 25-2 8 4-16Z', 'scale')
  + path('M-18 26Q-26 0-10-12 2-12 2 4-2 20-18 26Z', FIRE[1], 1.4) + ink('M-10-4Q-6 8-14 20M-4-4Q0 8-9 21M-15 2Q-12 12-17 21', 1.1, FIRE[4]) + path('M0-12Q-2-24 4-28L14-22Q14-14 10-8Z', FIRE[2], 1.4) + put(6, -28, 1, headRight(0, 0), true) + ink('M-2 26v5M5 25v5', 2);
// 屋根に降り立ち、翼を半ばたたむ
const land = () => plumes([[[-14, 6], [-32, 16], [-42, 36], [-62, 42]], [[-12, 8], [-24, 26], [-28, 46], [-44, 62]]]) + range(6, k => feather(-4 + k * 2, -6, -84 + k * 11, 42 - k * 2, 7, FIRE[k % 2 ? 1 : 2])).join('') + path(tube([[-16, 8], [-4, 4], [8, -6], [13, -18], [18, -24]], [3, 9, 8, 4.500, 4], 24), FIRE[2], 1.6) + tex(tube([[-10, 8], [0, 3], [8, -4]], [3, 7, 6], 14), 'scale', .8)
  + range(4, k => feather(0 + k * 2, -6, -78 + k * 16, 24, 6, FIRE[3])).join('') + headRight(20, -26) + ink('M-2 12v9m0 0l-4 2m4-2l4 2M5 9v11m0 0l-4 2m4-2l4 2', 1.8);
export const bird = [
  () => glow(84, .8) + rim(glide()) + ink('M-60 44q8-5 16 0t16 0 16 0 16 0M-40 52q8-5 16 0t16 0 16 0', 1.6, C.goldLight) + path('M-22 48Q0 42 26 48 0 56-22 48Z', FIRE[3], 0, 'opacity=".6"'),
  () => glow(84, .8) + rim(perch()), () => glow(90, .9) + rim(firebird()), () => glow(84, .9) + rim(land()), () => glow(96, 1) + rim(firebird()),
];
// 道ばたに落ちた、まだ光っている羽根
export const fallen = (turn: number) => {
  const a = turn * Math.PI / 180, x = -Math.sin(a) * 11, y = Math.cos(a) * 11;   // 羽根のまん中を原点に
  return glow(18, 1) + feather(x, y, turn, 22, 6, FIRE[2]) + feather(x, y, turn + 5, 13, 4, FIRE[4]);
};
const shell = glow(40) + path('M0-15Q11-12 11 2 10 13 0 13-10 13-11 2-11-12 0-15Z', FIRE[3], 1.5) + tex('M2-14Q11-11 11 2 10 13 0 13 8 4 2-14Z', 'hatch') + ink('M-10-1l5 4 5-4 5 4 5-4M-8-7l4 3 4-3 4 3 4-3', 1.1, FIRE[0]);
export const egg = shell;
// 2周目はひびが入り、3周目からは雛になっている
export const cracked = shell + ink('M-9-5l6 5-3 5 7 4M3-14l-3 6 6 4M9-3l-5 3', 1.6) + path('M-1-15L-6-9 1-7 4-13Z', '#fff3c4', 1);
export const chick = glow(30) + path('M-9 0Q-11-12 0-13 10-12 10-2 9 7 0 7-8 7-9 0Z', FIRE[3], 1.5) + path('M-9 0Q-17-4-17-10-10-9-6-4Z', FIRE[2], 1.2) + path('M9-8L16-6 9-3Z', FIRE[2], 1) + ink('M4-7h1.600M-1-13Q-4-18-7-17M1-13Q1-19-1-20', 1.7) + ink('M-3 7v4M4 7v4', 1.6);
export const ripples = ink([22, 31, 41].map(r => oval(0, 0, r, r * .72)).join(''), 1.1, C.goldLight, .7);

// 6つの印。各世界の5問目あたりの見どころに1つずつ隠れていて、最後の世界でそろう。水・土・風・水銀・火・金
const SIGN = ['M-6-4H6L0 6Z', 'M-6-4H6L0 6ZM-6 2H6', 'M-6 5H6L0-5ZM-6-1H6', 'M-3.500 0a3.500 3.500 0 1 1 7 0a3.500 3.500 0 1 1-7 0M0 3.500V8M-2.600 5.800H2.600M-4-7Q0-1 4-7', 'M-6 5H6L0-5Z', 'M-5 0a5 5 0 1 1 10 0a5 5 0 1 1-10 0M-.5 0h1'];
export const sigil = (k: number) => glow(24, .9) + ink(range(12, i => { const a = i * Math.PI / 6 + .26, c = Math.cos(a), q = Math.sin(a), e = i % 2 ? 19 : 16; return `M${(c * 13.500).toFixed(1)} ${(q * 13.500).toFixed(1)}L${(c * e).toFixed(1)} ${(q * e).toFixed(1)}`; }).join(''), 1.4, C.goldLight) + path(oval(0, 0, 11), C.gold, 1.5) + ink(oval(0, 0, 9), .7) + ink(SIGN[k], 1.7);
// 石に彫り込んだ印
export const carved = (k: number) => put(0, 0, 1.24, path(oval(0, 0, 12.500), C.stone, 1.4) + tex(oval(0, 0, 12.500), 'cross', .5)) + sigil(k);
// 畑や屋根に落ちる、飛ぶ鳥の影
export const shade = `<g transform="scale(1 .55)" opacity=".34">${firebird().replace(/<path[^>]*url\([^>]*>/g, '').replace(/fill="[^"]*"/g, 'fill="#2b2018"').replace(/stroke="[^"]*"/g, 'stroke="#2b2018"')}</g>`;
// 遊ぶ画面と同じ変成陣の六芒星。中央で火の鳥が燃える
export function finale(r: number): string {
  const at = (k: number, q = r): P => [Math.sin(k * Math.PI / 3) * q, -Math.cos(k * Math.PI / 3) * q], tri = (o: number) => seg([at(o), at(o + 2), at(o + 4)], true, 0);
  const d = oval(0, 0, r) + oval(0, 0, r * 1.12) + tri(0) + tri(1) + oval(0, 0, r * .5);
  const flames = path(`M0 ${r * .42}Q${-r * .5} ${r * .3} ${-r * .34} ${-r * .06}Q${-r * .2} ${r * .04} ${-r * .2} ${-r * .3}Q0 ${-r * .16} 0 ${-r * .56}Q${r * .2} ${-r * .2} ${r * .2} ${-r * .34}Q${r * .24} 0 ${r * .38} ${-r * .1}Q${r * .5} ${r * .3} 0 ${r * .42}Z`, FIRE[1], 1.4) + path(`M0 ${r * .38}Q${-r * .3} ${r * .28} ${-r * .2} 0Q${-r * .06} 0 0 ${-r * .3}Q${r * .08} 0 ${r * .2} ${-r * .02}Q${r * .3} ${r * .28} 0 ${r * .38}Z`, FIRE[3], 1);
  return glow(r * 1.6, .7) + flat(oval(0, 0, r * 1.12), '#141d3c', .75) + ink(d, 3.6) + ink(d, 1.8, C.goldLight) + flames + put(0, r * .02, r / 150, firebird()) + range(6, k => put(...at(k), .8, sigil(k))).join('');
}
// 麦畑に倒れた跡として現れる六芒星
export const cropMark = (r: number) => { const at = (k: number): P => [Math.sin(k * Math.PI / 3) * r, -Math.cos(k * Math.PI / 3) * r * .46], tri = (o: number) => seg([at(o), at(o + 2), at(o + 4)], true, 0), d = oval(0, 0, r * 1.14, r * .53) + tri(0) + tri(1); return ink(d, 5, '#7b6a2e') + ink(d, 3, '#f0dc9c') + ink(d, .7, INK, .6); };
// 錬金炉。山の頂で赤く燃え、煙が星になる
export const athanor = path(seg([[-16, 0], [-14, -26], [14, -26], [16, 0]]), C.stone, 1.6) + tex(seg([[-16, 0], [-14, -26], [14, -26], [16, 0]]), 'brick') + tex(seg([[3, 0], [3, -26], [14, -26], [16, 0]]), 'hatch') + path('M-14-26Q-13-42 0-44 13-42 14-26Z', C.redDark, 1.5) + tex('M-14-26Q-13-42 0-44 13-42 14-26Z', 'brick') + path('M-4-43V-52H4V-43Z', C.stoneDark, 1.2)
  + glow(30, 1, 0, -8) + path('M-8 0V-10Q0-20 8-10V0Z', FIRE[0], 1.3) + path('M-5 0Q-6-8-2-7 0-15 2-8 6-9 5 0Z', FIRE[3], .8) + path(oval(0, -33, 4), FIRE[4], 1)
  + ink(curve([[0, -53], [-8, -64], [8, -74], [-6, -86], [10, -98]]), 5, INK, .5) + ink(curve([[0, -53], [-8, -64], [8, -74], [-6, -86], [10, -98]]), 3, C.cream, .9);
export const bell = ink('M0 0V5', 3) + path('M-4 5Q-7 8-8 18-9 24-13 27H13Q9 24 8 18 7 8 4 5 0 3-4 5Z', C.gold, 1.6) + tex('M2 4Q7 8 8 18 9 24 13 27H4Q6 14 2 4Z', 'hatch') + ink('M-10 23H10M-7 13H7', .9) + path(oval(0, 29, 3), C.woodDark, 1);
// 羽ばたける火の鳥。奥の翼、背の上の人、体、手前の翼の順に重ねる
const side = (d: number, n = 1) => range(8, k => feather(-7 + k * 2.4, -3, -72 + k * 14 + d, (54 - Math.abs(k - 2) * 3) * n, 9, FIRE[k % 2 ? 1 : 2])).join('') + range(6, k => feather(-3 + k * 2.6, -2, -62 + k * 16 + d, 30 * n, 7, FIRE[3])).join('');
const edge = (a: string) => `<g stroke="${C.cream}" stroke-width="5">${a.replace(/<path[^>]*url\([^>]*>/g, '').replace(/ stroke="[^"]*" stroke-width="[^"]*"/g, '')}</g>`;
export const flyer = (rider = '') => {
  const tail = plumes([[[-14, 2], [-36, 10], [-56, 4], [-78, 14]], [[-14, 0], [-38, -2], [-58, -10], [-82, -4]], [[-14, 4], [-32, 18], [-52, 20], [-66, 32]]]);
  const trunk = path(tube([[-16, 2], [-2, 1], [12, -4], [20, -13], [25, -17]], [2, 9, 8, 4.5, 4], 24), FIRE[2], 1.6) + tex(tube([[-12, 3], [0, 3], [12, -2]], [2, 6, 5], 14), 'scale', .8) + headRight(28, -19);
  const far = side(16, .92), near = side(0);
  return glow(84, .8) + `<g class="flap far">${edge(far)}${far}</g>` + edge(tail + trunk) + tail + rider + trunk + `<g class="flap">${edge(near)}${near}</g>`;
};
// 正面から見た火の鳥。体と、左右に開く翼
const wide = (s: number) => range(8, k => feather(s * (5 + k * 3.6), -6 - k * 2.2, s * (118 - k * 14), 40 + k * 2.5 - (k > 5 ? (k - 5) * 4 : 0), 9, FIRE[k % 2 ? 1 : 2])).join('') + range(6, k => feather(s * (4 + k * 4), -7 - k * 2.6, s * (100 - k * 13), 23, 7, FIRE[3])).join('');
export const front = () => {
  const b = plume([[-2, 14], [-14, 34], [-10, 56], [-28, 74]], FIRE[1]) + plume([[2, 14], [12, 36], [6, 58], [20, 80]], FIRE[1]) + path('M0 20Q-10 6-7-8-5-20 0-24 6-20 7-8 10 6 0 20Z', FIRE[2], 1.6) + tex('M0 18Q-9 6-6-8 6-8 6-8 9 6 0 18Z', 'scale', .8) + path('M-5-20Q-7-32 2-34 8-33 7-28L15-31 7-23Q5-18 0-16Z', FIRE[3], 1.4) + ink('M2-28h1.500', 1.8) + ink('M0-34Q-4-42-9-42M2-34Q1-43-2-47M4-34Q6-41 5-46', 1.5, FIRE[1]);
  return { body: glow(90, .9) + edge(b) + b, wings: [-1, 1].map(k => `<g class="w${k > 0 ? 'r' : 'l'}">${edge(wide(k))}${wide(k)}</g>`).join('') };
};
