// タイトル画面の絵と、地図へ飛び込む演出。工房の大釜に元素を投げ込むと、大爆発が起きる
import { Signal } from '@kt3k/cell';
import { act, wait } from './act.ts';
import { DEBUG } from './debug.ts';
import { $ } from './dom.ts';
import { COLOR, sprite } from './elements.ts';
import { figure } from './hero.ts';
import { say } from './i18n.ts';
import { flat, ink, oval, puff, range, reseed, rnd } from './ink.ts';
import * as L from './logic.ts';

// 開いたときに一度だけ出す。言語を替えて読み直したときは出さない
export const front = new Signal(!DEBUG && !(() => {
  try { const back = sessionStorage.getItem('pyro-in'); sessionStorage.removeItem('pyro-in'); return back; } catch { return null; }
})());

// 絵は横390、縦700の台の上に置く。台は画面に収まる大きさに伸び縮みする
const W = 390, H = 700, RIM = 455, OUT = 'cubic-bezier(.2,.8,.3,1)';
const spot = (x: number, y: number, w: number, h = w) => `left:${(x - w / 2) / W * 100}%;top:${(y - h / 2) / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
const INK = '#120d13', line = (d: string, f: string, w = 2) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const full = (art: string, cls = '') => `<svg class="full ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${art}</svg>`;

const shelf = (y: number) => line(`M-1140 ${y}H1530V${y + 10}H-1140Z`, '#4a3324') + range(74, k => {
  const x = -1119 + k * 36 + rnd(-3, 3), h = rnd(24, 44), c = ['#54a08c', '#b0504a', '#c9983f', '#5d6fa8', '#7d5f93'][k % 5];
  if (k % 7 === 4) return line(`M${x - 11} ${y}V${y - 10}Q${x - 14} ${y - 27} ${x} ${y - 28} ${x + 14} ${y - 27} ${x + 11} ${y - 10}V${y}Z`, '#cfc3a2', 1.6) + flat(oval(x - 5, y - 16, 3.4, 4) + oval(x + 5, y - 16, 3.4, 4), INK);
  if (k % 3 === 2) return line(`M${x - 13} ${y}V${y - h}H${x + 13}V${y}Z`, c, 1.6) + ink(`M${x - 13} ${y - h + 7}h26M${x - 13} ${y - 8}h26`, 1.4, '#e0c070', .6);
  return line(`M${x - 5} ${y - h}H${x + 5}V${y - h * .7}Q${x + 14} ${y - h * .6} ${x + 14} ${y - h * .35}V${y}H${x - 14}V${y - h * .35}Q${x - 14} ${y - h * .6} ${x - 5} ${y - h * .7}Z`, c, 1.6) + ink(`M${x - 8} ${y - 5}V${y - h * .35}`, 2, '#fff', .45);
}).join('');
const room = () => `<defs><pattern id="wall" width="156" height="84" patternUnits="userSpaceOnUse"><path d="M0 0H156V84H0Z" fill="#1b1621"/>${[[1, 1, '#28222f'], [79, 1, '#2d2735'], [-38, 43, '#2a2432'], [40, 43, '#26202d'], [118, 43, '#2a2432']].map(([x, y, f]) => `<rect x="${x}" y="${y}" width="76" height="40" rx="4" fill="${f}"/>`).join('')}</pattern>
<linearGradient id="gilt" x2="0" y2="1"><stop stop-color="#fff0bd"/><stop offset=".55" stop-color="#dcae55"/><stop offset="1" stop-color="#93692b"/></linearGradient></defs>
<path d="M-1600-900H2000V610H-1600Z" fill="url(#wall)"/><path d="M-1600 600H2000V1700H-1600Z" fill="#17121b"/>${ink('M-1600 600H2000', 3, INK)}${shelf(250)}${shelf(324)}`;
const HEX = range(6, k => [195 + Math.sin(k * Math.PI / 3) * 38, 545 - Math.cos(k * Math.PI / 3) * 38]), tri = (o: number) => [0, 2, 4].map(k => HEX[(k + o) % 6].join(' ')).join('L');
const pot = () => line('M62 455Q36 625 195 625T328 455Z', '#2f3038', 4) + ink('M84 497Q84 582 158 610', 7, '#6b6d7c', .6) + ink(oval(195, 545, 44) + oval(195, 545, 38) + `M${tri(0)}ZM${tri(1)}Z` + oval(195, 545, 18), 2, '#c99a3e')
  + line(oval(195, RIM, 146, 34), '#444652', 4) + `<path class="brew" d="${oval(195, RIM, 126, 25)}" fill="#54dcb8"/>`;
const flame = (h: number) => { const f = (k: number) => `M20 ${80 - h * k}C${20 + 4 * k} ${80 - h * .7 * k} ${20 + 22 * k} ${80 - h * .5 * k} ${20 + 20 * k} ${80 - h * .2 * k}C${20 + 19 * k} 84 ${20 - 19 * k} 84 ${20 - 20 * k} ${80 - h * .2 * k}C${20 - 20 * k} ${80 - h * .42 * k} ${20 - 7 * k} ${80 - h * .5 * k} 20 ${80 - h * k}Z`; return `<svg viewBox="0 0 40 80">${flat(f(1), '#e8501c')}${flat(f(.75), '#ff9a3c')}${flat(f(.45), '#ffe08a')}</svg>`; };
const gem = (k: number, n: number, x: number, y: number, size: number, cls: string) => `<div class="${cls}" style="${spot(x, y, size)};--c:${COLOR[k]}"><div class="gem${cls === 'jewel' ? ' bob' : ''}" style="width:100%;height:100%;animation-delay:${-k * 1.1}s">${sprite(L.el(k, n))}</div></div>`;
const LETTERS: [string, number][] = [['P', 85], ['y', 145], ['r', 200], ['o', 247]], GEMS = [[0, 1, 93, 372, 74], [1, 2, 195, 334, 84], [2, 3, 297, 372, 74]];
const FLUNG = 9, BITS = 36;

export function picture() {
  reseed(7);
  return `<div class="stage">${full(room())}
<h1 class="full" aria-label="Pyro">${full(LETTERS.map(([c, x]) => `<g class="letter"><text x="${x}" y="150">${c}</text></g>`).join(''))}</h1>
<div class="glow" style="${spot(195, RIM, 620)}"></div>${range(6, k => `<div class="steam" style="${spot(150 + k * 37 % 100, 430, 90)};animation-delay:${-k * .84}s"></div>`).join('')}
${range(9, k => `<div class="lick" style="${spot(95 + k * 25, 592, 44, 88)};animation-delay:${-k * .13}s">${flame(rnd(56, 78))}</div>`).join('')}
<div class="ghost beam" style="${spot(195, RIM - 330, 400, 680)}"></div><div class="full cauldron">${full(pot())}${range(9, k => { const s = rnd(12, 26); return `<div class="boil" style="position:absolute;${spot(195 + (k * 53 % 190) - 95, RIM + k * 7 % 20 - 11, s)};animation-delay:${-k * .41}s"></div>`; }).join('')}</div>
<div class="ghost rays" style="${spot(195, RIM, 1100)}"></div>${range(3, k => `<div class="ghost shock" style="${spot(195, RIM, 200)};--c:${COLOR[k]}"></div>`).join('')}
${GEMS.map(([k, n, x, y, s]) => gem(k, n, x, y, s, 'jewel')).join('')}${range(BITS, k => `<i class="ghost bit" style="${spot(195, RIM, 13, 17)};--c:${[...COLOR, '#fff3c4'][k % 4]}"></i>`).join('')}
${range(FLUNG, k => gem(k % 3, k * 4 % 9 + 1, 195, RIM, 62, 'ghost flung')).join('')}<span class="hero" style="${spot(48, 638, 82, 103)}" aria-hidden="true">${figure}</span>
<button id="start">${say('start')}</button></div><div class="ghost flash"></div>`;
}

const CLOUDS = ['#e9dcf0', '#cfe9df', '#f4dfb4', '#efc9c4'];
// 大釜のふちに飛び乗り、三つの元素を投げ込む。釜は震えだし、爆発する。画面が煙で埋まるまで
export async function blast() {
  const box = $('front'), stage = box.querySelector<HTMLElement>('.stage')!, all = (s: string) => [...stage.querySelectorAll<HTMLElement>(s)], k = stage.clientWidth / W;
  const at = (x: number, y: number, more = '') => `translate(${x * k}px,${y * k}px)${more}`, BOOM = 2650, DROP = [1050, 1330, 1610];
  const start = stage.querySelector<HTMLButtonElement>('#start')!;
  start.disabled = true;
  act(start, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.92)', opacity: 1, offset: .3 }, { transform: 'scale(1.12)', opacity: 0 }], 320);

  // 自分は、ふちへ跳び、投げ込むたびに腕を振り、釜の震えにおびえ、吹き飛ばされて画面の手前へ消える
  const t = (ms: number) => ms / 3700, X = 22, Y = -178, toss = DROP.flatMap(d => [{ transform: at(X, Y, ' scale(1.08,.9)'), offset: t(d - 330) }, { transform: at(X, Y - 16, ' rotate(12deg)'), offset: t(d - 200) }, { transform: at(X, Y), offset: t(d - 70) }]);
  act(all('.hero')[0], [{ transform: at(0, 0), offset: 0 }, { transform: at(0, 0, ' scale(1.16,.78)'), offset: t(170), easing: 'ease-out' }, { transform: at(4, -250, ' rotate(-12deg) scale(.94,1.08)'), offset: t(430), easing: 'ease-in' }, { transform: at(X, Y, ' scale(1.14,.82)'), offset: t(630) }, ...toss, { transform: at(X, Y), offset: t(1760) },
    ...range(12, n => ({ transform: at(X + (n % 2 ? 3 : -3), Y - 2, ` rotate(${n % 2 ? 4 : -4}deg)`), offset: t(1850 + n * 60) })), { transform: at(X, Y, ' scale(1.16,.76)'), offset: t(BOOM - 50), easing: 'ease-out' },
    { transform: at(110, -330, ' rotate(300deg) scale(1.5)'), offset: t(BOOM + 380), easing: 'linear' }, { transform: at(170, -410, ' rotate(560deg) scale(2.4)'), offset: t(BOOM + 650), easing: 'ease-in' }, { transform: at(240, -1000, ' rotate(900deg) scale(4)'), offset: 1 }], 3700, { easing: 'ease-in-out' });

  // 元素が一つずつ弧を描いて飛び込み、中身の色が変わって、しぶきが上がる
  const brew = all('.brew')[0], jewels = all('.jewel');
  DROP.forEach((d, n) => {
    const [, , x, y] = GEMS[n], to = 195 - x + (n - 1) * 34, down = RIM - y;
    act(jewels[n], [{ transform: at(0, 0) }, { transform: at((n - 1) * -14, -70, ' scale(1.25) rotate(-60deg)'), offset: .5, easing: 'ease-in' }, { transform: at(to, down - 14, ' scale(.8) rotate(200deg)'), opacity: 1, offset: .96 }, { transform: at(to, down, ' scale(.3) rotate(220deg)'), opacity: 0 }], 520, { delay: d - 500, easing: 'ease-out' });
    act(all('.shock')[n], [{ transform: at((n - 1) * 34, 0, ' scale(.1,.03)'), opacity: 1 }, { transform: at((n - 1) * 34, 0, ' scale(1.1,.27)'), opacity: 0 }], 420, { delay: d, easing: OUT, fill: 'forwards' });
    all('.bit').slice(n * 12, n * 12 + 12).forEach((e, q) => { const a = Math.PI * (1.1 + q / 11 * .8), r = 60 + q * 29 % 70; e.style.setProperty('--c', COLOR[n]); act(e, [{ transform: at((n - 1) * 34, 0), opacity: 1 }, { transform: at((n - 1) * 34 + Math.cos(a) * r, Math.sin(a) * r), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: at((n - 1) * 34 + Math.cos(a) * r * 1.6, 20, ' scale(.4)'), opacity: 0 }], 560, { delay: d, easing: 'ease-out', fill: 'forwards' }); });
  });
  act(brew, [{ fill: '#54dcb8', offset: 0 }, { fill: '#54dcb8', offset: DROP[0] / BOOM }, { fill: COLOR[0], offset: DROP[0] / BOOM + .03 }, { fill: COLOR[0], offset: DROP[1] / BOOM }, { fill: COLOR[1], offset: DROP[1] / BOOM + .03 }, { fill: COLOR[1], offset: DROP[2] / BOOM }, { fill: '#ffd36b', offset: DROP[2] / BOOM + .04 }, { fill: '#ffffff', offset: 1 }], BOOM, { easing: 'linear' });

  // 釜がだんだん激しく震え、光が漏れる
  const pan = all('.cauldron')[0];
  act(pan, range(21, n => ({ transform: n === 20 ? 'none' : at((n % 2 ? 1 : -1) * n * .32, -(n % 3) * n * .12, ` rotate(${(n % 2 ? 1 : -1) * n * .06}deg)`) })), BOOM - DROP[2], { delay: DROP[2], easing: 'linear' });
  act(all('.rays')[0], [{ transform: 'scale(.05) rotate(0)', opacity: 0 }, { transform: 'scale(.4) rotate(40deg)', opacity: .7, offset: .5, easing: 'ease-in' }, { transform: 'scale(1.2) rotate(75deg)', opacity: 1, offset: .62, easing: 'ease-out' }, { transform: 'scale(1.5) rotate(150deg)', opacity: .9 }], 2100, { delay: DROP[2] + 100 });

  // 爆発。文字も瓶の中身も元素も、四方へ吹き飛ぶ
  act(box.querySelector('.flash')!, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 0 }], 620, { delay: BOOM - 30, easing: 'ease-out' });
  act(all('.beam')[0], [{ transform: 'scale(.2,0)', opacity: 1 }, { transform: 'scale(1.3,1.1)', opacity: 1, offset: .35 }, { transform: 'scale(1.5,1.2)', opacity: .8 }], 800, { delay: BOOM - 20, easing: OUT });
  act(stage, [0, 1, -1, .8, -.7, .5, -.3, 0].map((n, q) => ({ transform: at(n * 12, (q % 2 ? 1 : -1) * n * 9) })), 620, { delay: BOOM, easing: 'linear', fill: 'none' });
  all('.shock').forEach((e, n) => act(e, [{ transform: 'scale(.2,.06)', opacity: 1 }, { transform: `scale(${4 - n * .7},${1.7 - n * .3})`, opacity: 0 }], 900, { delay: BOOM + n * 100, easing: OUT, fill: 'forwards' }));
  all('.letter').forEach((e, n) => { const o = [115, 172, 223, 275][n], turn = (q: number, d: number, dx: number, dy: number) => `translate(${o + dx}px,${110 + dy}px) rotate(${d}deg) scale(${q}) translate(${-o}px,-110px)`; act(e, [{ transform: turn(1, 0, 0, 0), opacity: 1 }, { transform: turn(1.7, (n - 1.5) * 90, (n - 1.5) * 120, -60 - n % 2 * 70), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: turn(2.6, (n - 1.5) * 200, (n - 1.5) * 330, -260), opacity: 0 }], 950, { delay: BOOM, easing: OUT }); });
  all('.flung').forEach((e, n) => { const a = Math.PI * (1.06 + n / (FLUNG - 1) * .88), r = 250 + n * 97 % 190; act(e, [{ transform: 'scale(.2)', opacity: 0 }, { opacity: 1, offset: .02 }, { transform: at(Math.cos(a) * r * .8, Math.sin(a) * r, ` rotate(${n * 80 - 300}deg) scale(1.2)`), opacity: 1, offset: .6, easing: 'ease-in' }, { transform: at(Math.cos(a) * r * 1.3, Math.sin(a) * r + 130, ` rotate(${n * 120 - 460}deg) scale(1.7)`), opacity: 1 }], 1250, { delay: BOOM + n * 14, easing: OUT }); });

  // 色つきの煙が釜から湧いて、画面を埋める
  const S = Math.max(innerWidth, innerHeight) * .44, cols = Math.ceil(innerWidth / (S * .5)) + 1, rows = Math.ceil(innerHeight / (S * .5)) + 1, r = stage.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + RIM / H * r.height;
  $('omen').innerHTML = '<div class="haze"></div>' + range(cols * rows, n => `<svg class="smoke" width="${S}" height="${S}" viewBox="-70 -70 140 140" style="margin:${-S / 2}px">${line(puff(0, 0, 58, 50, 9), CLOUDS[(n * 7 + Math.floor(n / cols)) % 4], 1.6)}${ink('M-30 8Q-22-18 0-14 16-8 8 4 0 10-4 2M14 26Q34 24 34 6', 2, '#5b4a68', .45)}</svg>`).join('');
  act($('omen').firstElementChild!, { opacity: [0, 1] }, 250, { delay: BOOM + 760 });
  puffs(cols, rows).forEach(({ e, x, y, d }, n) => act(e, [{ transform: `translate(${x0}px,${y0}px) scale(0) rotate(-60deg)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${1.05 + n % 3 * .12}) rotate(${n * 47 % 40 - 20}deg)`, opacity: 1 }], 800, { delay: BOOM + 180 + d * 380, easing: OUT }));
  await wait(BOOM + 1050);
}
let grid = { cols: 1, rows: 1 };
// 煙の一つずつの行き先と、画面の中央からの遠さ
function puffs(cols: number, rows: number) {
  grid = { cols, rows };
  return [...$('omen').querySelectorAll('.smoke')].map((e, n) => {
    const x = (n % cols + (Math.floor(n / cols) % 2 ? .25 : -.05)) / (cols - 1) * innerWidth, y = Math.floor(n / cols) / (rows - 1) * innerHeight;
    return { e, x, y, d: Math.min(1, Math.hypot(x / innerWidth - .5, y / innerHeight - .5) / .7) };
  });
}
// 煙が、中央から外へ晴れていく
export function clear() {
  const haze = $('omen').querySelector('.haze');
  if (haze) act(haze, { opacity: [1, 0] }, 500);
  puffs(grid.cols, grid.rows).forEach(({ e, x, y, d }, n) => act(e, [{ transform: `translate(${x}px,${y}px) scale(${1.05 + n % 3 * .12}) rotate(${n * 47 % 40 - 20}deg)`, opacity: 1 }, { opacity: 1, offset: .35 }, { transform: `translate(${x + (x - innerWidth / 2) * .9}px,${y + (y - innerHeight / 2) * .7 - 40}px) scale(.7) rotate(${n * 47 % 40 + 30}deg)`, opacity: 0 }], 1150, { delay: 60 + d * 700, easing: 'ease-in' }));
}
