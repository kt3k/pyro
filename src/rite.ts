// 円に入るまでの、自分の場面
import { act, cue } from './act.ts';
import { $ } from './dom.ts';
import { COLOR, sprite } from './elements.ts';
import { figure } from './hero.ts';
import * as L from './logic.ts';
import { flyer } from './lore.ts';

const OUT = 'cubic-bezier(.2,.8,.3,1)';
const T = (x: number, y: number) => (dx: number, dy: number, k = '') => `translate(${x + dx}px,${y + dy}px)${k}`;
// 陣が広がり、光の柱が立ち、沈む。t は陣が出る時刻
function finish(omen: HTMLElement, x: number, y: number, t: number, hit: number, size: number) {
  cue('circle', t); cue('pillar', t + 260);
  const at = T(x, y), all = (s: string) => omen.querySelectorAll('#rite ' + s);
  all('.floor path').forEach((e, k) => act(e, { strokeDasharray: ['0 100', '100 100'] }, 420, { delay: t + k * 60 }));
  act(all('.floor')[0], [{ transform: at(0, 6, ' scale(.5,.2) rotate(-60deg)'), opacity: 1 }, { transform: at(0, 6, ` scale(${size},${size * .42}) rotate(20deg)`), opacity: 1, offset: .35 }, { transform: at(0, 6, ` scale(${size},${size * .42}) rotate(70deg)`), opacity: 1 }], hit - t + 100, { delay: t, easing: 'ease-out' });
  act(all('.pillar')[0], [{ transform: at(0, 12, ' scale(.3,0)'), opacity: 0 }, { transform: at(0, 12, ' scale(1.3,1.2)'), opacity: 1 }], 420, { delay: t + 260, easing: OUT });
  all('.spark').forEach((e, k) => { const a = k * 2.4; act(e, [{ transform: at(Math.cos(a) * 90, Math.sin(a) * 36), opacity: 0 }, { opacity: 1, offset: .2 }, { transform: at(Math.cos(a + 1.4) * 34, -120 - k * 9), opacity: 0 }], 700, { delay: t + 100 + k * 30, easing: 'ease-in' }); });
}
const FLASK = '<svg viewBox="-24 -40 48 60"><path d="M-6-34H6V-14Q20-8 18 6 14 18 0 18-14 18-18 6-20-8-6-14Z" fill="#e6f2dc" stroke="#2a1c22" stroke-width="3"/><path d="M-16-1Q-8-5 0-1T16-1Q19 14 0 15-19 14-16-1Z" fill="url(#glass)"/><path d="M-9-37H9V-30H-9Z" fill="url(#leaf-gold)" stroke="#2a1c22" stroke-width="2"/><path d="M-13 1Q-14-6-8-9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="-6" cy="5" r="2.500" fill="#fff"/><circle cx="5" cy="8" r="1.800" fill="#fff"/></svg>';
type Pick = (s: string) => HTMLElement[];
type Play = (all: Pick, at: ReturnType<typeof T>, hit: number, room: { side: number; top: number; hand: number; open: number }) => void;
interface Scene { hit: number; art: () => string; play: Play }
const many = (tag: string, cls: string, n: number) => `<${tag} class="${cls}"></${tag}>`.repeat(n);
const actor = (cls = '') => `<span class="hero actor ${cls}${$('me').classList.contains('left') ? ' left' : ''}">${figure}</span>`;
// 地面に広がる3色の衝撃波と、それに合わせた地図の揺れ
function shock(all: Pick, at: ReturnType<typeof T>, t: number) {
  all('.shock').forEach((e, k) => { e.style.setProperty('--c', COLOR[(k + 2) % 3]); act(e, [{ transform: at(0, 6, ' scale(.2,.09)'), opacity: 1 }, { transform: at(0, 6, ` scale(${3.5 - k * .6},${1.5 - k * .25})`), opacity: 0 }], 820, { delay: t + k * 90, easing: OUT, fill: 'forwards' }); });
  act($('map'), { translate: ['0 0', '-6px 5px', '5px -4px', '-3px 2px', '0 0'] }, 320, { delay: t, fill: 'none' });
}
// 光の柱に持ち上げられ、円の中へ沈む
const SINK = (from: number, foot = 5) => [{ y: foot, at: from }, { y: foot - 38, at: from + (1 - from) * .55, k: ' scale(.96,1.04)', ease: 'ease-in' }, { y: foot, at: .99, k: ' scale(.4,.1)' }, { y: foot, at: 1, k: ' scale(0)', o: 0 }];
interface Pose { x?: number; y: number; at: number; k?: string; o?: number; ease?: string }
const poses = (at: ReturnType<typeof T>, list: Pose[]): Keyframe[] => list.map(p => ({ transform: at(p.x ?? 0, p.y, p.k), opacity: p.o ?? 1, offset: p.at, easing: p.ease ?? 'ease-in-out' }));

// フラスコを掲げ、あたりの光を集めて、足もとに叩きつける
const gather: Scene = {
  hit: 2600,
  art: () => many('div', 'shock', 3) + actor() + '<div class="orb"></div>' + many('i', 'beam', 36) + `<div class="flask">${FLASK}</div>` + many('i', 'shard', 28),
  play(all, at, hit, { top, hand }) {
    const SMASH = 1660, t = (ms: number) => ms / hit, up = -Math.min(114, top - 30);
    act(all('.actor')[0], poses(at, [{ y: 5, at: 0 }, { y: 5, at: t(120), k: ' scale(1.1,.86)', ease: 'ease-out' }, { y: -10, at: t(280), k: ' scale(.95,1.07)' }, { y: 5, at: t(420) }, { y: 5, at: t(900), k: ' scale(1.05,.95)' }, { y: 5, at: t(1340), k: ' scale(1.1,.88)', ease: 'ease-out' }, { y: -34, at: t(1520), k: ` rotate(${-12 * Math.sign(hand)}deg) scale(.94,1.1)`, ease: 'ease-in' }, { y: 6, at: t(SMASH), k: ' scale(1.24,.72)', ease: 'ease-out' }, { y: 5, at: t(SMASH + 160) }, ...SINK(t(1880))]), hit);
    act(all('.flask')[0], [{ transform: at(hand, -16, ' scale(.25)'), opacity: 0 }, { transform: at(hand * .4, up + 24, ' scale(.8) rotate(-14deg)'), opacity: 1, offset: .16, easing: 'ease-out' }, { transform: at(0, up + 6, ' scale(1) rotate(8deg)'), offset: .3 }, { transform: at(0, up + 4, ' scale(1.25) rotate(-8deg)'), offset: .5 }, { transform: at(0, up, ' scale(1.6) rotate(7deg)'), offset: .7 }, { transform: at(0, up - 26, ' scale(1.8) rotate(-20deg)'), offset: .88, easing: 'ease-in' }, { transform: at(0, 0, ' scale(1.2) rotate(170deg)'), opacity: 1, offset: .995 }, { transform: at(0, 0, ' scale(0)'), opacity: 0 }], SMASH - 100, { delay: 100, easing: 'linear' });
    act(all('.orb')[0], [{ transform: at(0, up, ' scale(.1)'), opacity: 0 }, { transform: at(0, up, ' scale(.55)'), opacity: .8, offset: .4 }, { transform: at(0, up - 10, ' scale(1.35)'), opacity: 1, offset: .82, easing: 'ease-in' }, { transform: at(0, 0, ' scale(2.2)'), opacity: 1, offset: .94 }, { transform: at(0, 0, ' scale(3.4)'), opacity: 0 }], 1590, { delay: 260 });
    all('.beam').forEach((e, k) => {                       // 四方から3色の光が吸い込まれる
      const a = k * 2.4, d = 190 + k * 53 % 190, turn = ` rotate(${a * 180 / Math.PI}deg)`;
      e.style.setProperty('--c', COLOR[k % 3]);
      act(e, [{ transform: at(Math.cos(a) * d, up + Math.sin(a) * d, turn + ' scaleX(.3)'), opacity: 0 }, { opacity: 1, offset: .25 }, { transform: at(Math.cos(a) * 14, up + Math.sin(a) * 14, turn + ' scaleX(1.3)'), opacity: 1, offset: .95 }, { transform: at(0, up), opacity: 0 }], 560, { delay: 320 + k * 23, easing: 'ease-in' });
    });
    all('.shard').forEach((e, k) => {
      const a = Math.PI + (k + .5) / 28 * Math.PI, d = 70 + k * 41 % 90;
      e.style.setProperty('--c', ['#54dcb8', '#e6f2dc', '#ffc94d', '#ff7070'][k % 4]);
      act(e, [{ transform: at(0, 0), opacity: 1 }, { transform: at(Math.cos(a) * d, Math.sin(a) * d * 1.1, ` rotate(${k * 70}deg)`), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: at(Math.cos(a) * d * 1.5, 40, ` rotate(${k * 140}deg) scale(.4)`), opacity: 0 }], 800, { delay: SMASH, easing: OUT, fill: 'forwards' });
    });
    shock(all, at, SMASH);
  },
};

// 円のまわりを駆け回り、足あとの炎で陣を描いて、まん中へ飛び込む
const FLAMES = 36;
const spin: Scene = {
  hit: 2800,
  art: () => many('div', 'shock', 3) + many('i', 'flame', FLAMES) + actor('walk') + many('i', 'wall', 26) + many('i', 'puff', 14),
  play(all, at, hit, { side }) {
    const A = 280, B = 1560, LAND = 1920, N = 56, t = (ms: number) => ms / hit, R = Math.max(54, Math.min(92, side - 18)), r = R * .44, me = all('.actor')[0], svg = me.firstElementChild!;
    // だんだん速く、一周半
    const on = (u: number) => { const v = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), a = Math.PI / 2 + (.35 * u + .65 * v) * 3 * Math.PI, grow = Math.min(1, u * 9); return [Math.cos(a) * R * grow, Math.sin(a) * r * grow + 5, Math.sin(a), -Math.sin(a)] as const; };
    act(me, poses(at, [{ y: 5, at: 0 }, { y: 5, at: t(150), k: ' scale(1.14,.82)' },
      ...Array.from({ length: N + 1 }, (_, k): Pose => { const [x, y, d, vx] = on(k / N); return { x, y, at: t(A + (B - A) * k / N), k: ` rotate(${vx * 11}deg) scale(${1 + d * .14})`, ease: 'linear' }; }),
      { y: -84, at: t(1740), k: ' rotate(190deg)', ease: 'ease-in' }, { y: 5, at: t(LAND), k: ' rotate(360deg) scale(1.2,.74)', ease: 'ease-out' }, ...SINK(t(2080)).map(p => ({ ...p, k: ' rotate(360deg)' + (p.k ?? '') }))]), hit);
    act(svg, Array.from({ length: N + 1 }, (_, k) => ({ scale: on(k / N)[3] < 0 ? '-1 1' : '1 1', easing: 'steps(1)' })), B - A, { delay: A, easing: 'linear', fill: 'none' });
    act(me, Array.from({ length: N + 1 }, (_, k) => ({ zIndex: on(k / N)[2] > 0 ? 7 : 3, easing: 'steps(1)' })), B - A, { delay: A, easing: 'linear', fill: 'none' });
    all('.flame').forEach((e, k) => {                      // 奥の炎は自分の後ろ、手前の炎は前
      const u = .1 + k / FLAMES * .9, [x, y, d] = on(u), t0 = A + (B - A) * u + 30, spot = (s: number, near = 1) => at(x * near, (y - 5) * near + 8, ` scale(${s * (1 + d * .16)})`);
      e.style.zIndex = d > 0 ? '6' : '2';
      act(e, [{ transform: spot(.2), opacity: 0 }, { transform: spot(1.35 + k % 4 * .1), opacity: 1, offset: .12 }, { transform: spot(.8 + k % 3 * .12), opacity: 1, offset: .5 }, { transform: spot(1.1, .82), opacity: 1 }], hit + 100 - t0, { delay: t0 });
    });
    all('.puff').forEach((e, k) => { const u = k / 14, [x, y] = on(u); act(e, [{ transform: at(x, y, ' scale(.4)'), opacity: .8 }, { transform: at(x + (k % 2 ? 9 : -9), y - 14, ' scale(1.7)'), opacity: 0 }], 460, { delay: A + (B - A) * u, easing: 'ease-out', fill: 'forwards' }); });
    all('.wall').forEach((e, k) => {                       // 飛び込むと、火柱が上がる
      const a = k / 26 * 2 * Math.PI, h = 70 + k * 37 % 60, x = Math.cos(a) * R, y = Math.sin(a) * r;
      e.style.zIndex = y > 0 ? '6' : '2';
      act(e, [{ transform: at(x, y + 8, ' scale(.6,0)'), opacity: 0 }, { transform: at(x, y + 8, ` scale(1,${h / 80})`), opacity: .92, offset: .3 }, { transform: at(x, y + 8, ` scale(.9,${h / 110})`), opacity: .85, offset: .6 }, { transform: at(x * .45, y * .45 + 8, ` scale(1.1,${h / 56})`), opacity: .95 }], hit - LAND, { delay: LAND + k % 5 * 20, easing: 'ease-in-out' });
    });
    shock(all, at, LAND);
  },
};

// 火の鳥が画面の上から大きく弧を描いて降りてきて、頭上を一周し、また弧を描いて上へ飛び去る。
// 奥を飛ぶ間は小さく、自分や元素の後ろに回る。横は広い側が負。s でその向きを画面に合わせる
type Air = [x: number, y: number, z: number];
const EMBERS = 42;
function visit(all: Pick, at: ReturnType<typeof T>, from: number, to: number, side: number, top: number, s: number) {
  const N = 110, FINE = 400, R = Math.max(48, Math.min(92, side - 34)), high = -Math.max(72, Math.min(132, top - 52));
  const wide = Math.min(innerWidth - side, 330), sky = -top - 110, tall = (f: number) => sky + (high - sky) * f;   // f は、画面の上の外（0）から頭上（1）まで
  const loop = Array.from({ length: 10 }, (_, k): Air => { const a = (.72 - k * .25) * Math.PI; return [Math.cos(a) * R, high + Math.sin(a) * R * .3, Math.sin(a)]; });
  const ps: Air[] = [[side * .7, sky, -1.9], [-wide * .12, tall(.36), -1.6], [-wide * .62, tall(.52), -1], [-wide * .8, tall(.86), -.1], [-wide * .56, high + 34, .8], ...loop,
    [side * .62, high - 14, .7], [side * .56, tall(.8), .3], [-wide * .1, tall(.6), -.4], [-wide * .58, tall(.62), -.8], [-wide * .82, tall(.42), -1.2], [-wide * .5, sky, -1.8]], m = ps.length - 1;
  const curve = (u: number): Air => {                      // 点を通るなめらかな曲線
    const i = Math.min(m - 1, Math.floor(u * m)), t = u * m - i, g = (k: number) => ps[Math.max(0, Math.min(m, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    const f = (q: 0 | 1 | 2) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
    return [f(0) * s, f(1), f(2)];
  };
  // 点の間隔によらず、同じ速さで飛ぶように、道のりを測っておく
  const fine = Array.from({ length: FINE + 1 }, (_, k) => curve(k / FINE)), far = [0];
  for (let k = 1; k <= FINE; k++) { const [a, b] = [fine[k - 1], fine[k]]; far.push(far[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * R)); }
  const way = (v: number): Air => { const d = Math.max(0, Math.min(1, v)) * far[FINE], k = Math.max(1, far.findIndex(q => q >= d)); return curve((k - 1 + (d - far[k - 1]) / (far[k] - far[k - 1])) / FINE); };
  const bird = all('.bird')[0], path = Array.from({ length: N + 1 }, (_, k) => {
    const u = k / N, p = way(u), a = way(Math.max(0, u - .01)), b = way(Math.min(1, u + .01)), vx = b[0] - a[0], vz = (b[2] - a[2]) * R, face = vx / Math.hypot(vx, vz), dir = face < 0 ? -1 : 1;
    return { p, turn: Math.atan2(b[1] - a[1], Math.hypot(vx, vz)) * 50 * dir, wide: dir * Math.max(.3, Math.abs(face)), size: Math.max(.34, .74 + p[2] * .2) };
  });
  act(bird, path.map(({ p, turn, wide, size }, k) => ({ transform: at(p[0], p[1], ` rotate(${turn}deg) scale(${size * wide},${size})`), opacity: k && k < N ? 1 : 0 })), to - from, { delay: from, easing: 'linear' });
  act(bird, path.map(({ p }) => ({ zIndex: p[2] > 0 ? 7 : 2, easing: 'steps(1)' })), to - from, { delay: from, easing: 'linear' });
  all('.em').forEach((e, k) => {                           // 通ったあとに火の粉がこぼれる
    const u = (k + 1) / (EMBERS + 1), [x, y] = way(u), dx = k * 7 % 17 - 8;
    act(e, [{ transform: at(x + dx, y + k * 5 % 13 - 6, ' scale(1.1)'), opacity: 1 }, { transform: at(x + dx * 2.2, y + 52, ' scale(.1)'), opacity: 0 }], 760, { delay: from + (to - from) * u + 40, easing: 'ease-out', fill: 'forwards' });
  });
}

// 三つの元素を呼び出すと、火の鳥が祝福しに来る。飛び去ったら、頭上で一つに合成して足もとに落とす
const GHOSTS = 5;
const fuse: Scene = {
  hit: 4960,
  art: () => many('div', 'shock', 3) + actor() + [0, 1, 2].map(k => Array.from({ length: GHOSTS }, (_, g) => `<div class="gem" data-k="${k}" data-g="${g}">${g ? '' : sprite(L.el(k, k + 1))}</div>`).join('')).join('') + '<div class="orb"></div><div class="star"></div>' + many('i', 'shard', 26) + many('i', 'em', EMBERS) + `<svg class="bird" viewBox="-130 -130 260 260">${flyer()}</svg>`,
  play(all, at, hit, { side, top, hand, open }) {
    const UP = 560, JOIN = 3700, FALL = 4040, M = 88, t = (ms: number) => ms / hit, wide = Math.min(1, (side - 22) / 94), peak = -Math.min(110, top - 34);
    act(all('.actor')[0], poses(at, [{ y: 5, at: 0 }, { y: 5, at: t(140), k: ' scale(1.14,.82)', ease: 'ease-out' }, { y: -14, at: t(320), k: ' scale(.94,1.1)', ease: 'ease-in' }, { y: 5, at: t(470), k: ' scale(1.08,.9)' }, { y: 5, at: t(620) }, { y: 5, at: t(980), k: ' rotate(-6deg)' }, { y: 5, at: t(1180), k: ' scale(1.08,.9)', ease: 'ease-out' }, { y: -12, at: t(1330), k: ' scale(.96,1.06)', ease: 'ease-in' }, { y: 5, at: t(1480) }, { y: 5, at: t(1800), k: ' rotate(7deg)' }, { y: 5, at: t(2150), k: ' rotate(-4deg)' }, { y: 5, at: t(2560), k: ' rotate(7deg)' }, { y: 5, at: t(3100), k: ' rotate(-6deg)' }, { y: 5, at: t(3600), k: ' scale(1.1,.88)', ease: 'ease-out' }, { y: -8, at: t(3760), k: ' scale(.94,1.1)' }, { y: 5, at: t(3910) }, { y: 6, at: t(FALL), k: ' scale(1.2,.76)', ease: 'ease-out' }, { y: 5, at: t(FALL + 140) }, ...SINK(t(4220))]), hit);
    // 自分のまわりを回りながら昇り、速くなって一点に集まる
    const place = (k: number, u: number) => { const a = k * 2 * Math.PI / 3 + 10.2 * Math.PI * u ** 1.5, q = u < .8 ? 1 : 1 - ((u - .8) / .2) ** 1.6, w = (72 + 22 * Math.sin(u * Math.PI)) * q; return [Math.cos(a) * w * wide, -30 + (peak + 30) * u ** 3 + Math.sin(a) * w * .4, Math.sin(a), 1.08 + Math.sin(a) * .26 * q] as const; };
    all('.gem').forEach(e => {
      const k = +e.dataset.k!, g = +e.dataset.g!, len = JOIN - 200, a = (UP - 200) / len, dim = g ? .55 - g * .09 : 1, path = Array.from({ length: M + 1 }, (_, m) => ({ p: place(k, m / M), offset: (a + (1 - a) * m / M) * .999 })), delay = 200 + g * 32, [x0, y0] = place(k, 0);
      e.style.setProperty('--c', COLOR[k]);
      act(e, [{ transform: at(hand, -18, ' scale(.1)'), opacity: 0, offset: 0 }, { transform: at(x0 * .6, y0 - 44, ' scale(.9)'), opacity: dim, offset: a * .6 }, ...path.map(({ p, offset }) => ({ transform: at(p[0], p[1], ` scale(${p[3] * (g ? .85 - g * .12 : 1)})`), opacity: dim, offset })), { transform: at(0, peak, ' scale(.2)'), opacity: 0, offset: 1 }], len, { delay, easing: 'linear' });
      act(e, [{ zIndex: 6, offset: 0 }, ...path.map(({ p, offset }) => ({ zIndex: p[2] > 0 ? 6 : 3, offset, easing: 'steps(1)' })), { zIndex: 6, offset: 1 }], len, { delay, easing: 'linear' });
    });
    act(all('.orb')[0], [{ transform: at(0, peak, ' scale(.1)'), opacity: 0 }, { transform: at(0, peak, ' scale(1.9)'), opacity: 1, offset: .3 }, { transform: at(0, peak, ' scale(1.1)'), opacity: 1, offset: .55, easing: 'ease-in' }, { transform: at(0, 0, ' scale(1.3)'), opacity: 1, offset: .82 }, { transform: at(0, 4, ' scale(3)'), opacity: 0 }], 600, { delay: JOIN - 130, easing: 'linear' });
    act(all('.star')[0], [{ transform: at(0, peak, ' scale(0)'), opacity: 1 }, { transform: at(0, peak, ' scale(2) rotate(50deg)'), opacity: 1, offset: .38 }, { transform: at(0, peak, ' scale(1) rotate(80deg)'), opacity: 1, offset: .64, easing: 'ease-in' }, { transform: at(0, 0, ' scale(1.1) rotate(130deg)'), opacity: 1, offset: .97 }, { transform: at(0, 0, ' scale(0)'), opacity: 0 }], FALL - JOIN + 140, { delay: JOIN - 130, easing: 'linear' });
    all('.shard').forEach((e, k) => { const a = k * 2.4, d = 60 + k * 31 % 90; e.style.setProperty('--c', COLOR[k % 3]); act(e, [{ transform: at(0, peak), opacity: 1 }, { transform: at(Math.cos(a) * d, peak + Math.sin(a) * d, ' scale(.2)'), opacity: 0 }], 640, { delay: JOIN - 20, easing: OUT, fill: 'forwards' }); });
    cue('hop', 180); for (let k = 0; k < 3; k++) cue('gem', 330 + k * 130, L.el(k, k + 1));
    cue('wing', 560); cue('cry', 1500); cue('wing', 2300); cue('gather', JOIN - 1150); cue('merge', JOIN);
    visit(all, at, 420, 3720, side, top, open);
    shock(all, at, FALL);
  },
};

// n 問目の場面を始める。返り値は、円に入りきるまでの時間
const SCENES: [Scene, land: number][] = [[fuse, 4070], [gather, 1720], [spin, 1940]];
const ONLY: number | null = 0;                              // いまは、どの問題でも火の鳥の場面。null にすると、番号で3通りを順に見せる
export function rite(omen: HTMLElement, n: number, x: number, y: number) {
  const [{ hit, art, play }, land] = SCENES[ONLY ?? n % SCENES.length], side = Math.min(x, innerWidth - x);
  omen.querySelector('#rite')!.insertAdjacentHTML('beforeend', art());
  act($('me').firstElementChild!, [{ opacity: 0 }, { opacity: 0 }], hit + 400);   // 地図の自分は隠し、場面の中の自分を動かす
  play(s => [...omen.querySelectorAll<HTMLElement>('#rite ' + s)], T(x, y), hit, { side, top: y, hand: $('me').classList.contains('left') ? -17 : 17, open: x < innerWidth / 2 ? -1 : 1 });
  finish(omen, x, y, land, hit, Math.max(.75, Math.min(1.3, side / 92)));
  return hit;
}
