// 問題に入るまでの演出。地図で円が光に包まれ、錬成陣の画面が部品ごとに組み上がる
import { act, begin, hurried, large, stopShow, wait } from './act.ts';
import { $ } from './dom.ts';
import { COLOR, label } from './elements.ts';
import { game } from './game.ts';
import { sink, travel } from './hero.ts';
import { say } from './i18n.ts';
import * as L from './logic.ts';
import { look, node } from './road.ts';
import { names } from './world.ts';

const OUT = 'cubic-bezier(.2,.8,.3,1)', POP = 'cubic-bezier(.3,1.5,.5,1)';
const EMBLEM = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${['M0-95A95 95 0 1 1-.1-95Z', 'M0-84A84 84 0 1 1-.1-84Z', 'M0-84 72.7 42H-72.700Z', 'M0 84-72.7-42H72.700Z', 'M0-42A42 42 0 1 1-.1-42Z'].map(d => `<path pathLength="100" d="${d}"/>`).join('')}</svg>`;

// 1. 押した円まで歩いていく
export async function depart(n: number, enter: (n: number) => void) {
  const live = begin(), to = node(n)!, { top, bottom } = to.getBoundingClientRect();
  $('map').classList.add('busy');
  if (top < 90 || bottom > innerHeight - 90) {             // 見えていない円なら、先に画面に入れる
    look(to, hurried() || Math.abs(top) > innerHeight * 2 ? 'auto' : 'smooth');
    await wait(550);
    if (!live()) return;
    look(to);
  }
  await travel(n);
  if (!live()) return;
  await ignite(n, live);
  if (live()) enter(n);                                    // 画面が替わると、nav から assemble が呼ばれる
}

// 2. 雫を落とすと足もとに陣が広がり、光の柱の中へ沈む。円が燃え上がり、闇が広がって問題の番号と紋章が浮かぶ
export async function ignite(n: number, live: () => boolean) {
  const to = node(n)!, b = to.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  const omen = $('omen'), hit = 1500;
  omen.style.cssText = `--x:${x}px;--y:${y}px`;
  omen.innerHTML = '<div class="dim"></div><div class="rays"></div>' + `<div id="rite"><b class="drip"></b><div class="floor">${EMBLEM}</div><div class="pillar"></div>${'<i class="spark"></i>'.repeat(20)}</div>`
    + '<i class="ring"></i>'.repeat(4) + '<i class="fire"></i>'.repeat(30) + '<div class="white"></div>';
  const all = (s: string) => [...omen.querySelectorAll(s)];
  rite(omen, x, y, hit);
  act(all('.dim')[0], { opacity: [0, 1] }, 600);
  act(to, { transform: ['scale(1)', 'scale(.86)', 'scale(1.12)', 'scale(1)'] }, 420);
  act(all('.rays')[0], [{ transform: 'rotate(0) scale(.1)', opacity: 0 }, { transform: `rotate(${hit / 30}deg) scale(.5)`, opacity: .55, offset: hit / (hit + 900) }, { transform: `rotate(${hit / 30 + 60}deg) scale(1.5)`, opacity: 1 }], hit + 900, { easing: 'linear' });
  all('.white').forEach(e => act(e, { opacity: [0, .85, 0] }, 520, { delay: hit - 40, easing: 'ease-out' }));
  all('.ring').forEach((e, k) => act(e, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${5 + k * 1.6})`, opacity: 0 }], 900, { delay: hit + k * 110, easing: OUT, fill: 'forwards' }));
  all('.fire').forEach((e, k) => {
    const a = k * 2.4, d = 90 + k * 37 % 130;
    act(e, [{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 1, offset: .08 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.2)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d * 1.15 + 40}px) scale(0)`, opacity: 0 }], 1000, { delay: hit, easing: OUT });
  });
  act(to, { transform: ['scale(1)', 'scale(1.5)', 'scale(1.25)'], boxShadow: ['0 0 0 0 #ffe39a00', '0 0 50px 24px #ffd36bcc', '0 0 34px 14px #ffd36b99'] }, 480, { delay: hit, fill: 'forwards' });

  await wait(hit + 420);
  if (!live()) return;
  const iris = $('iris'), title = $('title'), pos = `translate(${x}px,${y}px)`;
  iris.hidden = false;
  title.innerHTML = `<i class="halo"></i>${'<i class="mote"></i>'.repeat(24)}${EMBLEM}<b>${say('stage', { n })}</b><span>${names[Math.floor((n - 1) / 10) % names.length]}</span>`;
  act(title, { opacity: [0, 1] }, 200, { delay: 200 });
  act(title.querySelector('.halo')!, [{ transform: 'rotate(0) scale(.3)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'rotate(70deg) scale(1.15)', opacity: .8 }], 1900, { delay: 350, easing: 'ease-out' });
  title.querySelectorAll('.mote').forEach((e, k) => {      // 火の粉が渦を巻いて紋章に集まる
    const a = k * 2.4, spot = (r: number, t: number) => `translate(${Math.cos(a + t) * r}px,${Math.sin(a + t) * r}px)`;
    act(e, [{ transform: spot(330, 0), opacity: 0 }, { transform: spot(230, .5), opacity: 1 }, { transform: spot(165, 1.1), opacity: 1 }, { transform: spot(128, 1.8) + ' scale(.3)', opacity: 0 }], 1000, { delay: 200 + k * 28, easing: 'ease-in' });
  });
  act(title.querySelector('svg')!, { transform: ['rotate(-90deg) scale(.6)', 'none'] }, 1300, { delay: 200, easing: OUT });
  title.querySelectorAll('path').forEach((e, k) => act(e, { strokeDasharray: ['0 100', '100 100'] }, 750, { delay: 260 + k * 120 }));
  act(title.querySelector('b')!, { opacity: [0, 1], transform: ['scale(2)', 'scale(1)'] }, 380, { delay: 650, easing: POP });
  act(title.querySelector('span')!, { opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, 350, { delay: 900 });
  await act(iris, { transform: [`${pos} scale(.2)`, `${pos} scale(${Math.hypot(innerWidth, innerHeight) / 38})`] }, 520, { easing: 'ease-in' });
  await wait(1180);
}

function rite(omen: HTMLElement, x: number, y: number, ms: number) {
  const at = (dx: number, dy: number, k = '') => `translate(${x + dx}px,${y + dy}px)${k}`, all = (s: string) => omen.querySelectorAll('#rite ' + s);
  const hand = $('me').classList.contains('left') ? -17 : 17;
  sink(ms);
  act(all('.drip')[0], [{ transform: at(hand, -20), opacity: 0 }, { transform: at(hand, -18), opacity: 1, offset: .4 }, { transform: at(0, 6), opacity: 1, offset: .95 }, { transform: at(0, 6, ' scale(3,.4)'), opacity: 0 }], 420, { delay: 120, easing: 'ease-in' });
  all('path').forEach((e, k) => act(e, { strokeDasharray: ['0 100', '100 100'] }, 520, { delay: 480 + k * 80 }));
  act(all('.floor')[0], [{ transform: at(0, 6, ' scale(1,.42) rotate(-60deg)'), opacity: 1 }, { transform: at(0, 6, ' scale(1.15,.48) rotate(60deg)'), opacity: 1 }], 1100, { delay: 440, easing: 'ease-out' });
  act(all('.pillar')[0], [{ transform: at(0, 12, ' scale(.3,0)'), opacity: 0 }, { transform: at(0, 12), opacity: .95 }], 420, { delay: 860, easing: OUT });
  all('.spark').forEach((e, k) => {
    const a = k * 2.4;
    act(e, [{ transform: at(Math.cos(a) * 80, Math.sin(a) * 32), opacity: 0 }, { opacity: 1, offset: .2 }, { transform: at(Math.cos(a + 1.4) * 34, -90 - k * 9), opacity: 0 }], 700, { delay: 640 + k * 34, easing: 'ease-in' });
  });
}

// 3. 陣の輪、線と穴、お題、元素、操作ボタンの順に組み上がる
export async function assemble() {
  const { stage, board } = game.get()!, { goal, w } = stage, h = stage.cells.length / w;
  const circle = $('circle'), fx = $('fx'), title = $('title'), iris = $('iris'), box = $('board'), side = circle.clientWidth, size = box.clientWidth / w;
  const c = goal ? COLOR[L.fam(goal)] : '#e9e2ff', mid = circle.getBoundingClientRect(), cx = mid.x + mid.width / 2, cy = mid.y + mid.height / 2;
  const live = begin();
  fx.style.setProperty('--c', c);
  fx.innerHTML = '<i class="arm"></i><i class="arm"></i>' + '<div class="wave"></div>'.repeat(3) + `<div id="banner" class="small">${goal ? say('only', { x: label(goal) }) : say('none')}</div>`;

  // 紋章が陣の位置へ動いて、輪に変わる
  iris.hidden = false;
  act(iris, [{ transform: 'scale(60)', opacity: 1 }, { transform: 'scale(60)', opacity: 0 }], 450);
  title.innerHTML = EMBLEM;
  const mark = title.querySelector('svg')!, m = mark.getBoundingClientRect();
  act(title, { opacity: [1, 1, 0] }, 750);
  large(mark, side, 1, 600, {}, { margin: `${-side / 2}px auto 0` });
  act(mark, { transform: [`scale(${m.width / side})`, `translate(${cx - m.x - m.width / 2}px,${cy - m.y - m.height / 2}px)`] }, 600);
  const [stars, inner, outer, ...rest] = [...$('ring').children].slice(1);
  act($('ring'), { transform: ['rotate(-120deg)', 'none'] }, 1500, { delay: 250, easing: OUT });
  [inner, outer].forEach((e, k) => act(e, { strokeDasharray: ['0 620', '620 620'] }, 1000, { delay: 350 + k * 150 }));
  rest.slice(0, -1).forEach((e, k) => act(e, { opacity: [0, 1], stroke: ['#fff2c4', '#ffe39a', '#a08b5e'] }, 500, { delay: 450 + k * 18 }));
  act(stars, { opacity: [0, 1] }, 700, { delay: 900 });
  fx.querySelectorAll('.arm').forEach((e, k) => act(e, [{ transform: `rotate(${k * 180}deg)`, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 }, { transform: `rotate(${k * 180 + 540}deg)`, opacity: 0 }], 1500, { delay: 350 }));

  // 穴と線は中央から外へ
  const far = (i: number) => Math.hypot(i % w - (w - 1) / 2, Math.floor(i / w) - (h - 1) / 2);
  box.querySelectorAll<HTMLElement>('.well').forEach((e, i) => act(e, { transform: [`${e.style.transform} scale(0)`, `${e.style.transform} scale(1)`], opacity: [0, 1] }, 420, { delay: 1000 + far(i) * 170, easing: POP }));
  box.querySelectorAll<HTMLElement>('.way').forEach(e => act(e, { transform: [`${e.style.transform} scaleX(0)`, `${e.style.transform} scaleX(1)`], background: ['#fff2c4', '#ffe39a', '#a08b5e'] }, 450, { delay: 1200 + far(+e.dataset.w!.split('-')[0]) * 170 }));

  // お題の印が中央に大きく現れてから、上の札へ収まる
  const G = 1700, sign = $('goal').querySelector('svg');
  if (sign) {
    const r = sign.getBoundingClientRect(), to = `translate(${cx - r.x - r.width / 2}px,${cy - r.y - r.height / 2}px)`, K = 3.2, opt = { delay: G, easing: 'linear', fill: 'backwards' } as const;
    large(sign, r.width, K, 1500, opt);
    act(sign, [{ transform: `${to} rotate(-200deg) scale(0)`, easing: POP }, { transform: `${to} scale(${3 / K})`, offset: .32 }, { transform: to, offset: .72, easing: 'ease-in-out' }, { transform: `scale(${1 / K})` }], 1500, opt);
  }
  fx.querySelectorAll('.wave').forEach((e, k) => act(e, [{ transform: 'scale(.15)', opacity: 0 }, { opacity: .9, offset: .2 }, { transform: 'scale(1.2)', opacity: 0 }], 850, { delay: k < 2 ? G + 120 + k * 180 : 4250, easing: 'ease-out' }));
  act($('banner'), [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(1)', offset: .22 }, { opacity: 1, transform: 'scale(1)', offset: .8 }, { opacity: 0, transform: 'scale(.9)' }], 1250, { delay: G + 180 });
  act($('goal').querySelector('div')!, { opacity: [0, 1], transform: ['translateX(24px)', 'none'] }, 350, { delay: G + 1200, easing: OUT });

  // 元素が下の段から順に落ちてきて、穴にはまる
  const order = board.map((p, i) => p ? i : -1).filter(i => i >= 0).sort((a, b) => Math.floor(b / w) - Math.floor(a / w) || a % w - b % w), gap = Math.min(130, 1000 / order.length);
  order.forEach((i, k) => {
    const e = box.querySelector<HTMLElement>(`.tile[data-i="${i}"]`)!, tx = i % w * size, ty = Math.floor(i / w) * size, at = (d: number, s = '') => `translate(${tx}px,${ty - d}px)${s}`, delay = G + 1250 + k * gap;
    act(e, [{ transform: at(side * .8), opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' }, { opacity: 1, offset: .15 }, { transform: at(0, ' scale(1.12,.88)'), offset: .62, easing: 'ease-out' }, { transform: at(9), offset: .8, easing: 'ease-in' }, { transform: at(0), opacity: 1 }], 560, { delay });
    const drop = document.createElement('div');
    drop.className = 'drop'; drop.style.cssText = `width:${size}px;height:${size}px;left:${(side - w * size) / 2 + tx}px;top:${(side - h * size) / 2 + ty}px;--c:${COLOR[L.fam(board[i]!.v)]}`;
    fx.append(drop);
    act(drop, [{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 450, { delay: delay + 340, easing: 'ease-out', fill: 'forwards' });
  });

  // 操作まわり
  const slide = (e: Element, from: string, delay: number) => act(e, { opacity: [0, 1], transform: [from, 'none'] }, 420, { delay, easing: POP });
  slide($('no'), 'translateY(-50px)', 3750);
  // 舞台は、景色、住人、自分の順に現れる
  const scene = $('scene');
  act(scene.querySelector('.stage')!, { opacity: [0, 1] }, 500, { delay: 3000 });
  scene.querySelectorAll('.stage .bit').forEach((e, k) => act(e.firstElementChild!, { translate: ['0 90px', '0 0'] }, 480, { delay: 3200 + k * 110, easing: POP }));
  $('heaven').querySelectorAll('.sky').forEach((e, k) => act(e, { opacity: [0, 1], transform: ['translateY(-40px)', 'none'] }, 600, { delay: 3500 + k * 150, easing: OUT }));
  act(scene.querySelector('.hero')!, { transform: ['translateY(90px)', 'none'] }, 450, { delay: 3900, easing: POP });
  slide($('msg'), 'translateY(16px)', 3950); slide($('resign'), 'translateY(80px)', 4000); slide($('book'), 'translateY(80px)', 4200);
  act(circle, { transform: ['scale(1)', 'scale(1.045)', 'scale(1)'] }, 420, { delay: 4250 });
  await wait(4720);
  if (live()) stopShow();                                  // 動きをすべて外すと、ふだんの見た目に重なる
}
