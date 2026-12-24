// 円に入るまでの、火の鳥と自分の場面。3通りを問題の番号で順に見せる
import { act } from './act.ts';
import { figure } from './hero.ts';
import * as O from './lore.ts';

const OUT = 'cubic-bezier(.2,.8,.3,1)';
const T = (x: number, y: number) => (dx: number, dy: number, k = '') => `translate(${x + dx}px,${y + dy}px)${k}`;
const body = () => document.querySelector('#me>span')!;
// 陣が広がり、光の柱が立ち、沈む。t は陣が出る時刻
function finish(omen: HTMLElement, x: number, y: number, t: number, hit: number, size: number) {
  const at = T(x, y), all = (s: string) => omen.querySelectorAll('#rite ' + s);
  all('.floor path').forEach((e, k) => act(e, { strokeDasharray: ['0 100', '100 100'] }, 420, { delay: t + k * 60 }));
  act(all('.floor')[0], [{ transform: at(0, 6, ' scale(.5,.2) rotate(-60deg)'), opacity: 1 }, { transform: at(0, 6, ` scale(${size},${size * .42}) rotate(20deg)`), opacity: 1, offset: .35 }, { transform: at(0, 6, ` scale(${size},${size * .42}) rotate(70deg)`), opacity: 1 }], hit - t + 100, { delay: t, easing: 'ease-out' });
  act(all('.pillar')[0], [{ transform: at(0, 12, ' scale(.3,0)'), opacity: 0 }, { transform: at(0, 12, ' scale(1.3,1.2)'), opacity: 1 }], 420, { delay: t + 260, easing: OUT });
  all('.spark').forEach((e, k) => { const a = k * 2.4; act(e, [{ transform: at(Math.cos(a) * 90, Math.sin(a) * 36), opacity: 0 }, { opacity: 1, offset: .2 }, { transform: at(Math.cos(a + 1.4) * 34, -120 - k * 9), opacity: 0 }], 700, { delay: t + 100 + k * 30, easing: 'ease-in' }); });
}
const add = (omen: HTMLElement, html: string) => omen.querySelector('#rite')!.insertAdjacentHTML('beforeend', html);

const PX = 1.3;                                            // 鳥の絵の1目盛りの大きさ
const bird = (art: string, cls = 'bird') => `<svg class="${cls}" viewBox="-130 -130 260 260">${art}</svg>`;
const rider = figure.replace('<svg ', `<svg x="-24" y="-56" width="${58 / PX}" height="${73 / PX}" `);
type V = [number, number];
// 点を通るなめらかな曲線
const spline = (ps: V[]) => (u: number): V => {
  const m = ps.length - 1, i = Math.min(m - 1, Math.floor(u * m)), t = u * m - i, g = (k: number) => ps[Math.max(0, Math.min(m, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  const f = (q: 0 | 1) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
  return [f(0), f(1)];
};
// 曲線に沿い、進む向きに体を傾けて飛ぶ。通ったあとに火の粉を残す
function flight(omen: HTMLElement, e: Element, x: number, y: number, way: (u: number) => V, t0: number, t1: number, size: (u: number) => number, embers = 40, from = 1, to = 1) {
  const at = T(x, y), N = 80; let sy = 1, want = 1, first = true;
  const frames = Array.from({ length: N + 1 }, (_, k) => {
    const u = k / N, [px, py] = way(u), [ax, ay] = way(Math.max(0, u - .008)), [bx, by] = way(Math.min(1, u + .008)), a = Math.atan2(by - ay, bx - ax);
    if (Math.abs(Math.cos(a)) > .3) want = Math.sign(Math.cos(a));
    sy = first ? want : sy + (want - sy) * .62; if (Math.abs(sy) < .45) sy = .45 * want; first = false;
    return { transform: at(px, py, ` rotate(${a * 180 / Math.PI}deg) scale(${size(u)},${size(u) * sy})`), opacity: k === 0 ? from : k === N ? to : 1 };
  });
  // 角度が半回転を越えて跳ばないようにする
  let prev: number | null = null;
  for (const f of frames) f.transform = f.transform.replace(/rotate\(([-\d.e]+)deg\)/, (_, d) => { let v = +d; if (prev !== null) while (Math.abs(v - prev) > 180) v += v < prev ? 360 : -360; prev = v; return `rotate(${v}deg)`; });
  act(e, frames, t1 - t0, { delay: t0, easing: 'linear' });
  const box = omen.querySelector('#rite')!;
  for (let k = 0; k < embers; k++) {
    const i = document.createElement('i'), u = k / embers, [px, py] = way(u), dx = k * 7 % 15 - 7;
    i.className = 'em'; box.insertBefore(i, box.firstChild);
    act(i, [{ transform: at(px + dx, py + k * 5 % 11 - 5, ' scale(1.2)'), opacity: 1 }, { transform: at(px + dx * 2.4, py + 34, ' scale(.1)'), opacity: 0 }], 620, { delay: t0 + (t1 - t0) * u + 30, easing: 'ease-out', fill: 'forwards' });
  }
}
const hideMe = (ms: number) => act(body(), [{ opacity: 0 }, { opacity: 0 }], ms);
const left = () => document.getElementById('me')!.classList.contains('left');
const actor = () => `<span class="hero actor${left() ? ' left' : ''}">${figure}</span>`;
// 帽子の羽根がきらりと光る
const glint = (e: Element, x: number, y: number, delay: number) => { const at = T(x + (left() ? 14 : -14), y - 60); act(e, [{ transform: at(0, 4, ' scale(0)'), opacity: 0 }, { transform: at(0, 0, ' scale(1.2) rotate(60deg)'), opacity: 1, offset: .4 }, { transform: at(0, 0, ' scale(0) rotate(140deg)'), opacity: 0 }], 540, { delay }); };
// 円が画面の上の方にあるときは、低く飛んで画面に収める
const low = (way: (u: number) => V, y: number) => { const k = Math.max(.45, Math.min(1, (y - 40) / 235)); return (u: number): V => { const [a, b] = way(u); return [a, b < 0 ? b * k : b]; }; };
const puff = (all: (s: string) => NodeListOf<HTMLElement>, x: number, y: number, t: number) => all('.shock').forEach((e, k) => { const at = T(x, y); e.style.setProperty('--c', ['#ffe39a', '#ff9a3c', '#ff7070'][k]); act(e, [{ transform: at(0, 6, ' scale(.2,.09)'), opacity: 1 }, { transform: at(0, 6, ` scale(${3.2 - k * .6},${1.35 - k * .25})`), opacity: 0 }], 760, { delay: t + k * 80, easing: OUT, fill: 'forwards' }); });

// 帽子の羽根で火の鳥を呼び、背に飛び乗って、宙を回って飛び込む
function ride(omen: HTMLElement, x: number, y: number, hit: number) {
  const at = T(x, y), all = (s: string) => omen.querySelectorAll<HTMLElement>('#rite ' + s), GET = 1130;
  hideMe(hit + 400);
  add(omen, '<div class="shock"></div>'.repeat(3) + `<div class="glint"></div>${actor()}` + bird(O.flyer(), 'bird solo') + bird(O.flyer(rider), 'bird duo'));
  const s = x < innerWidth / 2 ? 1 : -1;                   // 広い方から来る
  glint(all('.glint')[0], x, y, 160);
  act(all('.actor')[0], [{ transform: at(0, 5), opacity: 1 }, { transform: at(0, 5, ' scale(1.08,.9)'), opacity: 1, offset: .1 }, { transform: at(0, -5, ' rotate(-6deg)'), offset: .22 }, { transform: at(0, 5), offset: .36 }, { transform: at(0, 5, ' scale(1.14,.8)'), offset: .72, easing: 'ease-out' }, { transform: at(6 * s, -46, ` rotate(${-8 * s}deg)`), opacity: 1, offset: .999 }, { opacity: 0, transform: at(6 * s, -46) }], GET, { easing: 'ease-in-out' });
  const inn = low(spline([[-250 * s, -210], [-190 * s, -95], [-95 * s, -22], [6 * s, -28]]), y), out = low(spline([[6 * s, -28], [84 * s, -58], [112 * s, -150], [34 * s, -232], [-74 * s, -190], [-64 * s, -96], [0, 4]]), y);
  flight(omen, all('.solo')[0], x, y, inn, 420, GET, () => 1, 22, 0, 0);
  flight(omen, all('.duo')[0], x, y, u => out(u ** .92), GET, hit, u => 1 + .14 * Math.sin(u * Math.PI) - (u > .86 ? (u - .86) * 4.6 : 0), 46, 0);
  finish(omen, x, y, 1900, hit, 1.15);
  puff(all, x, y, hit - 40);
}

// 火の鳥がまわりを舞って炎で陣を描き、翼で包んで、いっしょに沈む
function embrace(omen: HTMLElement, x: number, y: number, hit: number) {
  const at = T(x, y), all = (s: string) => omen.querySelectorAll<HTMLElement>('#rite ' + s), A = 240, B = 1620, R = 96, r = 40;
  hideMe(hit + 400);
  const f = O.front();
  add(omen, '<i class="flaactor"></i>'.repeat(30) + '<div class="shock"></div>'.repeat(3) + bird(O.flyer(), 'bird back') + bird(f.body, 'bird fbody') + actor() + bird(f.wings, 'bird fwings') + bird(O.flyer(), 'bird fore') + '<div class="orb"></div><div class="glint"></div>');
  glint(all('.glint')[0], x, y, 60);
  const ang = (u: number) => Math.PI * (.98 - 3.5 * u), way = (u: number): V => { const a = ang(u), k = 1 + (1 - Math.min(1, u * 3)) ** 2 * 1.3; return [Math.cos(a) * R * k, Math.sin(a) * r * k - 16 - (1 - Math.min(1, u * 1.6)) ** 1.5 * 150]; };
  // 奥を飛ぶ間は自分の後ろ、手前を飛ぶ間は前に見せる
  const fore = (u: number) => Math.sin(ang(u)) > 0;
  for (const c of ['back', 'fore']) flight(omen, all('.' + c)[0], x, y, low(way, y), A, B, u => .74 + Math.sin(ang(u)) * .14, c === 'back' ? 34 : 0);
  for (const c of ['back', 'fore']) act(all('.' + c + '>*')[0].parentElement!, Array.from({ length: 81 }, (_, k) => ({ visibility: fore(k / 80) === (c === 'fore') && k < 80 ? 'visible' : 'hidden', easing: 'steps(1,start)' })), B - A, { delay: A, easing: 'linear' });
  all('.flaactor').forEach((e, k) => { const u = .43 + k / 30 * .57, a = ang(u), px = Math.cos(a) * R, py = Math.sin(a) * r, t = A + (B - A) * u;
    act(e, [{ transform: at(px, py + 8, ' scale(.2)'), opacity: 0 }, { transform: at(px, py + 8, ` scale(${1.2 + k % 4 * .1})`), opacity: 1, offset: .12 }, { transform: at(px, py + 8, ` scale(${.75 + k % 3 * .1})`), opacity: 1, offset: .55 }, { transform: at(px * .7, py * .7 + 8, ' scale(1)'), opacity: 1 }], hit + 100 - t, { delay: t }); });
  act(all('.actor')[0], [{ transform: at(0, 5), opacity: 1 }, { transform: at(0, -7, ' rotate(-5deg)'), offset: .06 }, { transform: at(0, 5), offset: .12 }, { transform: at(0, 5), offset: B / hit }, { transform: at(0, -22), offset: 2200 / hit }, { transform: at(0, -22, ' scale(.96)'), offset: 2640 / hit, easing: 'ease-in' }, { transform: at(0, 4, ' scale(.3,.1)'), opacity: 1, offset: .99 }, { transform: at(0, 4, ' scale(0)'), opacity: 0 }], hit, { easing: 'ease-in-out' });
  const rise = [{ transform: at(0, 0, ' scale(.2)'), opacity: 0 }, { transform: at(0, -58, ' scale(1.12)'), opacity: 1, offset: .32 }, { transform: at(0, -62, ' scale(1.05)'), opacity: 1, offset: .7, easing: 'ease-in' }, { transform: at(0, 0, ' scale(.12)'), opacity: 1, offset: .99 }, { transform: at(0, 0, ' scale(0)'), opacity: 0 }];
  for (const c of ['.fbody', '.fwings']) act(all(c)[0], rise, hit - B + 40, { delay: B - 40 });
  const W = hit - B + 40;
  for (const [c, k] of [['.wl', -1], ['.wr', 1]] as const) act(all(c)[0], [{ transform: 'rotate(0) scale(.5)', offset: 0 }, { transform: `rotate(${-22 * k}deg) scale(1.15)`, offset: .3 }, { transform: `rotate(${-8 * k}deg) scale(1.15)`, offset: .42, easing: 'ease-in' }, { transform: `translate(${10 * k}px,4px) rotate(${88 * k}deg) scale(1.02,1.1)`, offset: .66, easing: 'ease-out' }, { transform: `translate(${8 * k}px,4px) rotate(${96 * k}deg) scale(.95,1.1)`, offset: 1 }], W, { delay: B - 40 });
  act(all('.orb')[0], [{ transform: at(0, -40, ' scale(.2)'), opacity: 0 }, { transform: at(0, -40, ' scale(1.1)'), opacity: .75, offset: .5, easing: 'ease-in' }, { transform: at(0, 2, ' scale(.8)'), opacity: 1 }], 800, { delay: hit - 800 });
  finish(omen, x, y, B, hit, 1.02);
  puff(all, x, y, hit - 30);
}

// 円の中から火の鳥が飛び立ち、羽根を残して円へ帰る。自分はそれを追って飛び込む
function chase(omen: HTMLElement, x: number, y: number, hit: number) {
  const at = T(x, y), all = (s: string) => omen.querySelectorAll<HTMLElement>('#rite ' + s), UP = 200, IN = 2060, s = x < innerWidth / 2 ? 1 : -1;
  const near = s * Math.min(104, Math.min(x, innerWidth - x) - 50);   // 端の円では、鳥が画面の外へ出ないように
  hideMe(hit + 400);
  add(omen, '<div class="shock"></div>'.repeat(3) + '<div class="hole"></div>' + actor() + bird(O.flyer(), 'bird solo') + '<i class="wall"></i>'.repeat(14) + `<svg class="quill" viewBox="-20 -20 40 40">${O.fallen(20)}</svg>`);
  const way = low(spline([[0, 0], [26 * s, -92], [96 * s, -150], [60 * s, -226], [-40 * s, -232], [-near, -160], [-near * .6, -92], [-4 * s, -58], [0, 6]]), y);
  flight(omen, all('.solo')[0], x, y, way, UP, IN, u => u < .1 ? .15 + u * 8.5 : u > .9 ? Math.max(.1, 1 - (u - .9) * 9) : 1, 56, 1, 0);
  all('.wall').forEach((f, k) => { const a = k / 14 * 2 * Math.PI, h = .5 + k * 37 % 50 / 100, first = k % 2 === 0, t = first ? UP - 60 : IN - 60; act(f, [{ transform: at(Math.cos(a) * 34, Math.sin(a) * 15 + 8, ' scale(.5,0)'), opacity: 0 }, { transform: at(Math.cos(a) * 40, Math.sin(a) * 17 + 8, ` scale(.8,${h})`), opacity: 1, offset: .35 }, { transform: at(Math.cos(a) * 46, Math.sin(a) * 20 + 8, ' scale(.5,0)'), opacity: 0 }], 520, { delay: t, easing: 'ease-out' }); });
  const side = -46 * s;
  // 驚いて脇へ跳びのき、見上げて目で追い、羽根を見つけて、あとを追う
  act(all('.actor')[0], [{ transform: at(0, 5), opacity: 1, offset: 0 }, { transform: at(0, 5, ' scale(1.1,.86)'), offset: 170 / hit, easing: 'ease-out' }, { transform: at(side * .6, -34, ` rotate(${-14 * s}deg)`), offset: 360 / hit, easing: 'ease-in' }, { transform: at(side, 14, ' scale(1.14,.8)'), offset: 540 / hit }, { transform: at(side, 14), offset: 640 / hit }, { transform: at(side, 14, ` rotate(${-7 * s}deg)`), offset: 1000 / hit }, { transform: at(side, 14, ` rotate(${6 * s}deg)`), offset: 1650 / hit }, { transform: at(side, 14, ` rotate(${9 * s}deg)`), offset: IN / hit }, { transform: at(side, 4), offset: (IN + 120) / hit }, { transform: at(side, 14, ' scale(1.16,.78)'), offset: (IN + 360) / hit, easing: 'ease-out' }, { transform: at(side * .4, -82, ` rotate(${40 * s}deg)`), offset: (IN + 660) / hit, easing: 'ease-in' }, { transform: at(0, 6, ` rotate(${150 * s}deg) scale(.3)`), opacity: 1, offset: .99 }, { transform: at(0, 6, ' scale(0)'), opacity: 0 }], hit);
  act(all('.hole')[0], [{ transform: at(0, 5, ' scale(.2)'), opacity: 0 }, { transform: at(0, 5), opacity: 1, offset: .15 }, { transform: at(0, 5, ' scale(1.1)'), opacity: 1 }], hit + 100 - UP, { delay: UP - 100 });
  act(all('.quill')[0], [{ transform: at(-30 * s, -210, ' rotate(-30deg)'), opacity: 0 }, { transform: at(-6 * s, -160, ' rotate(35deg)'), opacity: 1, offset: .2 }, { transform: at(-40 * s, -110, ' rotate(-35deg)'), offset: .5 }, { transform: at(-10 * s, -62, ' rotate(30deg)'), offset: .8 }, { transform: at(-18 * s, -20, ' rotate(0) scale(.6)'), opacity: 0 }], 1500, { delay: 1050, easing: 'linear' });
  finish(omen, x, y, IN + 40, hit, 1.15);
  puff(all, x, y, IN);
}

// n 問目の場面を始める。返り値は、円に入りきるまでの時間
const SCENES = [[chase, 3100], [ride, 3000], [embrace, 3200]] as const;
export function rite(omen: HTMLElement, n: number, x: number, y: number) {
  const [play, hit] = SCENES[n % 3];
  play(omen, x, y, hit);
  return hit;
}
