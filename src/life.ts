// 絵地図に住む人と生き物。どれも足もとの中央が原点で、右を向く
import { C, INK, curve, flat, fuse, glow, ink, oval, path, pick, put, range, seg, spine, side, tex, tube, type P } from './ink.ts';
import { shadow } from './scenery.ts';

// ---- 四つ足 ----
// 深い胸、締まった腹、引き締まった後ろ脚。首と頭は別に描く
const TORSO = 'M-23-40Q-28-37-26-30-23-25-16-28-4-25 6-21 16-18 21-28 23-36 12-41-4-38-14-41-20-43-23-40Z';
const HIND = (x: number) => tube([[x, -32], [x + 4, -20], [x - 2, -13], [x, -1.5], [x + 2, 0]], [6.4, 3, 1.5, 1.2, 1.9], 14);
const FORE = (x: number) => tube([[x, -26], [x + .6, -14], [x - .4, -2], [x + 1.4, 0]], [4, 1.8, 1.2, 1.9], 12);
const LIFT = (x: number) => tube([[x, -26], [x + 7, -18], [x + 5, -9]], [4, 1.9, 1.5], 10);
const hooves = ink('M-20 0h3.5M13 0h3.5M-11-.4h3.5', 2.2);
const quad = (f: string, far: string, front: string[]) => shadow(25) + fuse([HIND(-12), LIFT(16)], far, 1.8) + fuse([TORSO, HIND(-20), FORE(13), ...front], f, 2.2) + flat(TORSO, 'url(#chiaroscuro)') + hooves
  + flat(oval(-17, -37, 1.5) + oval(-11, -35, 1.1) + oval(-5, -36, 1.4) + oval(-14, -32, 1), '#ffe7ad', .7)
  + tex('M-24-31Q-20-25-14-28-2-25 7-21 15-19 20-28 10-25 0-30-12-32-24-31Z', 'hatch', 1);
const HEAD = 'M8-41Q20-42 25-51 29-55 33-52L43-44Q45-40 41-39L32-40Q26-32 20-24Z';
const antlers = 'M27-52Q18-60 15-72M20-60q-8 0-12-6M16-67q-6-2-8-7M31-53Q36-62 45-68M36-60q8 0 11-4M40-65q1-5 0-9';
const eye = ink('M32.500-47.500h1.500M41.500-41.500l-3 .3', 1.5), ear = path('M26-51Q17-54 16-50 20-46 26-48Z', C.bone, .9);
const tail = path('M-25-39Q-31-37-29-30-25-32-24-35Z', C.bone, 1);
export const stag = quad('#a06f40', '#6f4c2c', [HEAD]) + tail + ink(antlers, 3.2) + ink(antlers, 1.5, C.bone) + ear + eye + ink('M20-27l-3-5M23-31l-3-5M26-36l-3-5M17-24l-3-4', .9);
export const doe = quad('#b07d4a', '#7a5532', [tube([[12, -34], [25, -26], [32, -12]], [7, 4.4, 3.2], 12), tube([[31, -13], [35, -3]], [3.6, 1.8], 8)]) + tail + path('M29-15Q22-19 20-15 24-11 29-11Z', C.bone, .9) + ink('M33-10v1.500', 1.5);
export const unicorn = quad(C.cream, C.stone, [HEAD]) + path('M30-53 47-78 34-52Z', C.gold, 1) + ink('M33-57l3.500 1M36-61.500l3 1M39-66l2.500 1', .7) + ear + eye
  + ink(range(8, k => `M${28 - k * 2.4} ${-53 + k * 1.7}q-8 2-7 ${10 + k * .4} 1 3-2 5`).join(''), 1.5, C.stoneDark) + ink('M41-39q0 4-2 6M39-39q0 3-2 5', 1.1, C.stoneDark) + ink('M-25-38Q-38-40-36-26-34-16-40-10M-25-37Q-34-34-32-22-31-14-35-8', 1.7, C.stoneDark);
export const hound = (f = C.cream) => shadow(17) + fuse([tube([[-12, -11], [-19, -8], [-26, -2]], [3, 1.4, 1.1], 8), tube([[10, -11], [17, -5], [23, -1]], [2.8, 1.3, 1.1], 8), tube([[-11, -11], [-14, -5], [-20, 0]], [3.2, 1.4, 1.1], 8), tube([[11, -11], [20, -9], [28, -6]], [2.8, 1.3, 1], 8), tube([[-14, -13], [0, -14], [12, -13]], [3.6, 2.8, 4.8], 12), tube([[12, -14], [18, -20], [20, -20]], [4, 2.8, 2.8], 8), tube([[18, -20], [28, -18]], [3.2, 1.4], 6)], f, 2)
  + path('M17-22Q12-20 14-14 18-15 20-20Z', C.wood, .9) + ink('M15-16l3 3', 2, C.red) + ink('M-15-14Q-24-16-26-24', 1.7) + ink('M22-20h1', 1.4);
export const boar = shadow(19) + fuse(['M-20-10Q-24-20-13-24 0-29 11-23 19-20 27-10 28-6 24-6 16-3 11-7 0-4-12-6-18-6-20-10Z', tube([[-13, -10], [-14, 0]], [4, 1.5], 6), tube([[-6, -8], [-5, 0]], [3.4, 1.5], 6), tube([[8, -9], [8, 0]], [3.4, 1.5], 6), tube([[13, -8], [15, 0]], [3, 1.4], 6)], '#8a6648', 2.2)
  + tex('M-20-11Q-10-14 0-11 12-10 20-9 14-3 11-7 0-4-12-6-18-6-20-10Z', 'hatch', 1) + ink(range(9, k => `M${-14 + k * 3.4} ${-23.500 - Math.sin(k / 8 * 3.1) * 3}l-2.500-5`).join(''), 1.3) + path('M20-8Q24-9 23-14 27-9 24-6Z', C.cream, .9) + path('M9-22L8-28 14-22Z', '#8a6648', 1) + ink('M16-16h1.600M-20-15q-6-2-4 4', 1.6);
export const ox = shadow(24) + fuse(['M-24-24Q-26-10-18-9L12-9Q22-10 23-19L31-14Q35-15 34-20L27-30Q20-31 14-28-6-26-18-28-23-28-24-24Z', ...[-19, -12, 9, 15].map(x => tube([[x, -12], [x, 0]], [3.4, 1.8], 6))], '#a87b54', 2.2) + tex('M-24-18Q0-14 22-18 20-9 12-9H-18Q-24-10-24-18Z', 'hatch') + ink('M26-29Q24-37 31-38M30-22h1.500M-24-25Q-31-22-29-12', 1.7) + ink('M12-30L18-14', 3, C.woodDark);

// ---- 人 ----
interface Who { tunic?: string; hood?: string; gown?: boolean; back?: P; fore?: P; kit?: string }
const arm = (h: P, f: string) => { const d = `M0-15.500Q${h[0] * .5 + 1} ${(h[1] - 15) / 2 + 2} ${h[0]} ${h[1]}`; return ink(d, 4.2) + ink(d, 2.6, f) + path(oval(h[0], h[1], 1.5), C.flesh, .6); };
export function person({ tunic = C.red, hood = C.cream, gown = false, back = [-5, -9], fore = [6, -10], kit = '' }: Who = {}): string {
  return shadow(8) + arm(back, tunic) + (gown ? '' : ink('M-2-7L-3 0h2.500M2-7L3.500 0H6', 3.2) + ink('M-2-7L-3-.500M2-7L3.500-.500', 1.6, C.bone))
    + path(gown ? 'M-3.600-17Q-6-8-7 0H7Q6-8 3.600-17Z' : 'M-3.600-17Q-5-10-6-5.500H6Q5-10 3.600-17Z', tunic, 1.1) + tex(gown ? 'M1-17Q3-8 3 0H7Q6-8 3.600-17Z' : 'M1-17Q3-10 3-5.500H6Q5-10 3.600-17Z', 'hatch') + ink('M-4.600-10.500H4.600', 1.3) + path(oval(1, -10.5, 1.1), C.gold, .5)
    + ink(gown ? 'M-5-2H5M-2-5V-8' : 'M-4-7H4', .65, C.goldLight)
    + path('M-4.500-16Q-5-26 .5-26.500 5.500-26 4.500-16 0-13.500-4.500-16Z', hood, 1.1) + ink('M-3-19Q-4-25 1-25', .86, C.goldLight, .75) + path(oval(1.4, -20.500, 2.7, 3.1), C.flesh, .8) + ink('M2.400-21h.6M2-18.800h1.500', .8) + arm(fore, tunic) + kit;
}
const lantern = (x: number, y: number) => glow(16, 1, x, y + 5) + path(`M${x - 2.500} ${y + 2}h5v6h-5Z`, C.goldLight, .9) + ink(`M${x} ${y}v2`, 1);
// この地図の旅人。青い頭巾に灯りを持ち、どの世界にも1人だけいる
export const traveller = person({ tunic: C.blueDark, hood: C.blue, gown: true, back: [-7, -10], fore: [10, -17], kit: ink('M-7-22V0', 1.6) + lantern(10, -17) });
export const hunter = person({ tunic: C.green, hood: C.red, fore: [8, -20], back: [-7, -9], kit: ink('M4-20Q9-15 14-22', 3.6) + ink('M4-20Q9-15 14-22', 2, C.bone) + ink('M-8 0V-32', 1.7) + path('M-10-31L-8-40-6-31Z', C.stone, .8) });
export const reaper = (t: string) => person({ tunic: t, hood: C.ochre, fore: [11, -7], back: [8, -12], kit: ink('M11-7Q20-9 18-1 16 2 12 1', 1.7) });
export const monk = person({ tunic: '#6a4a36', hood: '#6a4a36', gown: true, fore: [6, -14], back: [5, -13] });
export const bearer = person({ tunic: C.cream, hood: C.red, gown: true, fore: [6, -14], back: [5, -12], kit: ink('M7 0V-40', 1.7) + path('M7-40H22L18-34 22-28H7Z', C.red, 1) });
export const pointer = person({ tunic: C.ochre, hood: C.red, fore: [12, -26], back: [-6, -9] });
export const juggler = person({ tunic: C.red, hood: C.gold, fore: [9, -20], back: [-9, -20], kit: range(5, k => path(oval(-10 + k * 5, -28 - Math.sin(k / 4 * 3.14) * 9, 2), pick([C.gold, C.cream, C.blue]), .8)).join('') });
export const torch = (t: string) => person({ tunic: t, hood: C.cream, fore: [9, -18], back: [-5, -9], kit: ink('M9-14V-26', 1.8) + glow(16, 1, 9, -30) + path('M6-26Q4-32 9-37 14-32 12-26Z', C.red, .9) + path('M8-26Q7-30 9-32 11-29 10-26Z', C.gold, .5) });
export const miner = (t: string) => person({ tunic: t, hood: C.ochre, fore: [8, -19], back: [5, -12], kit: ink('M4-9L13-29', 2.600) + ink('M4-9L13-29', 1.2, C.wood) + ink('M5-31Q14-33 20-24', 2.400) });
export const goat = shadow(11) + ink('M-8-9V0M-4-8V0M5-8V0M9-9L11 0', 2.200) + path('M-12-14Q-12-19-6-18L6-18Q10-19 12-25L20-24Q23-22 20-20L16-18Q14-9 8-8H-7Q-12-8-12-14Z', C.cream, 1.4) + tex('M-11-11Q0-8 13-12L8-8H-7Z', 'hatch') + ink('M13-25Q8-33 2-32M15-25Q12-34 7-36', 1.700) + ink('M16-23h1M17-19l-1 5M-12-16l-3-3', 1.300);
export const goose = path('M-7-4Q-8-9 0-8 4-8 5-14 6-17 9-15L12-14 8-13Q8-5 3-2-4-1-7-4Z', C.cream, 1) + ink('M-1-2V0M2-2V0M8-14.500h.5M9-14l3 0', 1.2, C.redDark);
export const folk = () => person({ tunic: pick([C.red, C.blue, C.ochre, C.olive]), hood: pick([C.cream, C.red, C.blue, C.wood]), gown: pick([true, false]), fore: pick<P>([[6, -10], [9, -15]]) });
export const plough = put(34, 0, 1, ox) + ink('M8-14L-16-6-26-14M-16-6L-20 2-8 1Z', 2.4) + ink('M8-14L-16-6-26-14', 1, C.wood) + put(-36, 1, 1, person({ tunic: C.blue, hood: C.cream, fore: [10, -14], back: [9, -12] }));
const wheel = path(oval(0, -7, 7), C.wood, 1.4) + path(oval(0, -7, 4.8), C.paper, .8) + ink(range(4, k => { const t = k * Math.PI / 4, a = Math.cos(t) * 5, b = Math.sin(t) * 5; return `M${(-a).toFixed(1)} ${(-7 - b).toFixed(1)}L${a.toFixed(1)} ${(-7 + b).toFixed(1)}`; }).join(''), 1);
export const cart = shadow(26) + path('M-22-14Q-26-32-8-36 10-39 20-30 26-22 20-14Z', C.ochre, 1.4) + tex('M-22-14Q-26-32-8-36 10-39 20-30 26-22 20-14Z', 'thatch') + path(seg([[-22, -15], [22, -15], [19, -8], [-19, -8]]), C.wood, 1.3) + put(-11, 0, 1, wheel) + put(12, 0, 1, wheel) + ink('M22-12L36-9', 2.4) + put(52, 0, .85, ox);

// ---- 海のもの ----
export function mermaid(): string {
  const t: P[] = [[0, -24], [2, -10], [-6, 2], [-20, 4], [-28, -8]];
  return path('M-28-6Q-42-8-44-20-34-20-29-14-26-24-16-26-18-12-26-5Z', C.olive, 1.2) + ink('M-29-9L-38-16M-27-9L-21-21', .8) + fuse([tube(t, [6, 7.500, 7, 5, 2.400], 24)], '#26ae9a', 2.2, 'scale') + ink('M-25-4Q-18 10-6 3T1-18', 1.4, '#f7e39a')
    + ink('M5-34Q14-33 16-46', 4) + ink('M5-34Q14-33 16-46', 2.4, C.flesh) + path('M-2-43Q-2-38-6-37-10-35-9-30-6-26-7-20 0-15 7-20 5-26 7-30 9-35 6-37 2-38 2-43Z', C.flesh, 1.3) + ink('M-7-35Q-13-29-7-23L-2-24', 4) + ink('M-7-35Q-13-29-7-23L-2-24', 2.4, C.flesh)
    + path('M-9-33Q-2-31 6-33L6-22Q-2-18-7-22Z', C.blue, 1) + ink('M-7-29L-1-26 6-29M-7-22L6-23', 1.1, C.goldLight)
    + path('M-6-42Q-10-55 1-56 10-55 7-43 4-45 5-49-2-51-3-45-4-38-8-32-8-25-13-22-14-32-6-42Z', C.ochre, 1.3) + path(oval(1, -46, 4, 5), C.flesh, .9) + ink('M0-46.500h.8M3-46.500h.8M1-43.500h2M-10-26Q-8-36-5-42M-7-30Q-5-38-4-44', .9) + path('M-5-51Q0-58 7-51Q1-54-5-51Z', C.gold, .8)
    + path(oval(17, -52, 5, 6), C.gold, 1.1) + path(oval(17, -52, 3.2, 4.200), C.cream, .7);
}
export const kraken = () => { const arms: P[][] = [[[-8, -4], [-26, -16], [-40, -6], [-48, -26], [-40, -34]], [[-4, -4], [-18, -30], [-30, -34], [-24, -52], [-14, -48]], [[4, -4], [20, -28], [30, -30], [28, -50], [18, -50]], [[8, -4], [28, -14], [40, -4], [50, -20], [44, -32]]];
  return arms.map(a => fuse([tube(a, [5, 4, 3, 2, 1], 26)], '#a8563a', 2) + spine(a, 14).slice(1, -2).map(s => { const p = side(s, 1.500); return path(oval(p[0], p[1], 1.1), C.cream, .5); }).join('')).join('') + path('M-13 2Q-18-16-10-28 0-44 10-28 18-16 13 2Z', '#b4643f', 1.6) + tex('M3-36Q18-20 13 2H4Q10-16 3-36Z', 'hatch') + path(oval(-5, -10, 3.600) + oval(5, -10, 3.600), C.cream, 1) + path(oval(-4, -9.500, 1.500) + oval(6, -9.500, 1.500), INK, 0); };
// 波の巻き。大きなうねり
export const swell = ink(range(3, k => `M${-34 + k * 24} 2q2-14 14-13 9 2 7 8-3 4-7 1-1-4 2-4M${-32 + k * 24} 6q10 4 22-2`).join(''), 1.4) + ink(range(3, k => `M${-32 + k * 24} 3q3-11 12-10`).join(''), 1.3, C.cream);
export const foam = (w: number) => path(curve(range(16, (k): P => { const t = k / 16 * Math.PI * 2, r = k % 2 ? 1 : .8; return [Math.cos(t) * w * r, Math.sin(t) * w * .2 * r]; }), true), C.cream, 1) + ink(`M${-w * .6} 0q${w * .2}-4 ${w * .4} 0t${w * .4} 0`, .9);
