// クリアから次の問題までの演出。タップすると今の場面をとばす
import { Signal } from '@kt3k/cell';
import { $ } from './dom.ts';
import { COLOR, sprite } from './elements.ts';
import * as L from './logic.ts';
import { game, type cleared } from './game.ts';
import { look, node, road, shape } from './road.ts';

export const screen = new Signal<'map' | 'play'>('map');
export const showing = new Signal(false);                   // 演出の途中か
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let showId = 0, skipping = false, veilAt = 0;
const running = new Set<Animation>(), waits = new Set<() => void>();
const wait = (ms: number) => skipping ? Promise.resolve() : new Promise<void>(done => {
  const end = () => { clearTimeout(t); waits.delete(end); done(); };
  const t = setTimeout(end, calm ? Math.min(ms, 300) : ms);
  waits.add(end);
});
function act(e: Element, frames: Keyframe[] | PropertyIndexedKeyframes, duration: number, opt: KeyframeAnimationOptions = {}): Promise<unknown> {
  const a = e.animate(frames, { duration, fill: 'both', easing: 'ease-in-out', ...opt });
  running.add(a);
  if (skipping || calm) a.finish();
  return a.finished.catch(() => {});
}
export function skip() {
  if (performance.now() - veilAt < 350) return;            // 最後の一手の勢いで押したぶんは無視
  skipping = true;
  for (const a of running) a.finish();
  for (const end of [...waits]) end();
}
export function stopShow() {
  showId++; skipping = false;
  for (const a of running) a.cancel();
  running.clear();
  for (const end of [...waits]) end();
  showing.update(false);
  $('iris').hidden = true;
  $('fx').innerHTML = '';
  $('map').classList.remove('busy');
}
const scene = () => { skipping = false; veilAt = performance.now(); showing.update(true); };

export interface Next {
  enter(n: number): void;       // 次の問題を始める
  rest(n: number): void;        // 地図へ戻って止まる
}
export async function celebrate({ no: n, goal, opens }: NonNullable<ReturnType<typeof cleared.get>>, { enter, rest }: Next) {
  const id = ++showId, live = () => id === showId;
  scene();
  await wait(620);                                         // 最後の合成と落下が終わるまで
  if (!live()) return;
  await sceneClear(goal);
  if (!live()) return;
  if (!opens) return rest(n);                              // 解き直しのときは地図で止まる
  scene();
  await sceneRoad(n, goal, live);
  if (!live()) return;
  await sceneEnter(n + 1, enter);
}

// 1. 残った印が陣の中央で輝く
async function sceneClear(goal: number) {
  const c = goal ? COLOR[L.fam(goal)] : '#e9e2ff', side = $('circle').clientWidth, fx = $('fx');
  const { w, cells } = game.get()!.stage, h = cells.length / w, size = $('board').clientWidth / w;
  fx.style.setProperty('--c', c);
  fx.innerHTML = '<div class="wave"></div>'.repeat(3) + '<div class="spark"></div>'.repeat(22) + `<div id="banner">${goal ? '錬成成功' : '完全消滅'}</div>`;
  for (const e of $('board').querySelectorAll('.well,.way')) act(e, { opacity: [1, .12] }, 500);
  const t = $('board').querySelector<HTMLElement>('.tile:not(.gone)');
  if (t) {
    t.style.zIndex = '5';
    act(t, { transform: [t.style.transform, `translate(${(w - 1) / 2 * size}px,${(h - 1) / 2 * size}px) scale(1.9)`] }, 700, { easing: 'cubic-bezier(.3,1.4,.5,1)' });
  }
  act($('ring'), { transform: ['rotate(0)', 'rotate(360deg)'] }, 2100);
  fx.querySelectorAll('.wave').forEach((e, k) => act(e, [{ transform: 'scale(.15)', opacity: 0 }, { opacity: .9, offset: .2 }, { transform: 'scale(1.25)', opacity: 0 }], 1000, { delay: 450 + k * 260, easing: 'ease-out' }));
  fx.querySelectorAll('.spark').forEach((e, k) => {
    const a = k * 2.4, d = side * (.32 + .22 * (k * 7 % 5) / 4), to = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`;
    act(e, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: to + ' scale(1)', opacity: 1, offset: .65 }, { transform: to + ' scale(0)', opacity: 0 }], 1300, { delay: 500 + k % 4 * 90, easing: 'cubic-bezier(.1,.7,.3,1)' });
  });
  act($('banner'), [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)' }], 450, { delay: 650, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  await wait(2500);
}

// 2. 地図に戻り、光が道を走って錠を外し、印が次の円まで進む
async function sceneRoad(n: number, goal: number, live: () => boolean) {
  await act($('play'), { opacity: [1, 0] }, 260);
  if (!live()) return;
  screen.update('map');
  $('map').classList.add('busy');
  road.update({ now: n });
  const { x, y, step } = shape($('road').clientWidth, n), from = node(n)!, to = node(n + 1)!, flash = (k: number) => {
    const e = document.createElement('div');
    e.className = 'flash'; e.style.left = x(k) + 'px'; e.style.top = y(k) + 'px';
    $('road').append(e);
    act(e, [{ transform: 'scale(.7)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }], 700, { easing: 'ease-out' });
  };
  look(from);
  const walker = document.createElement('div');
  walker.id = 'walker';
  walker.innerHTML = goal ? sprite(goal).replace(/<text.*<\/text>/, '') :   // 数字は問題番号と紛らわしいので出さない
    '<svg viewBox="-40 -40 80 80"><circle r="20" fill="#ffe39a"/></svg>';
  const at = (x: number, y: number, k = 1) => `translate(${x}px,${y}px) scale(${k})`, x0 = x(n), y0 = y(n);
  walker.style.transform = at(x0, y0);
  $('road').append(walker);
  act($('map'), { opacity: [0, 1] }, 260);
  act(walker, { transform: [at(x0, y0, 2.4), at(x0, y0)] }, 500, { easing: 'cubic-bezier(.3,1.3,.5,1)' });
  await wait(430);
  if (!live()) return;
  from.classList.replace('now', 'clear'); flash(n);
  await wait(450);
  if (!live()) return;

  $('road').querySelector(':scope>svg')!.insertAdjacentHTML('beforeend', `<path id="step" d="${step(n + 1)}"/>`);
  const line = document.querySelector<SVGPathElement>('#step')!, len = line.getTotalLength();
  line.style.strokeDasharray = `${len} ${len}`;
  await act(line, { strokeDashoffset: [len, 0] }, 650);
  if (!live()) return;
  const lock = to.querySelector('.lock')!;
  act(to, { transform: ['translateX(0)', 'translateX(-5px)', 'translateX(5px)', 'translateX(-4px)', 'translateX(0)'] }, 320);
  await wait(320);
  if (!live()) return;
  act(lock.querySelector('.bow')!, { transform: ['rotate(0)', 'rotate(50deg)'] }, 200);
  act(lock, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-10px)', opacity: 1, offset: .35 }, { transform: 'translateY(46px) rotate(35deg)', opacity: 0 }], 650, { delay: 180, easing: 'ease-in' });
  await wait(260);
  if (!live()) return;
  to.disabled = false; to.classList.add('now'); flash(n + 1);
  act(to, { transform: ['scale(.7)', 'scale(1.2)', 'scale(1)'] }, 450);
  await wait(650);
  if (!live()) return;

  look(to, skipping || calm ? 'auto' : 'smooth');
  act(walker, Array.from({ length: 25 }, (_, k) => {
    const p = line.getPointAtLength(len * k / 24);
    return { transform: at(p.x, p.y - Math.sin(k / 24 * Math.PI) * 14, 1 + Math.sin(k / 24 * Math.PI) * .25) };
  }), 850);
  await wait(1000);
}

// 3. 円が広がって画面を覆い、次の問題が現れる
async function sceneEnter(n: number, enter: Next['enter']) {
  const b = node(n)!.getBoundingClientRect(), iris = $('iris'), title = $('title'), id = showId;
  const at = `translate(${b.x + b.width / 2}px,${b.y + b.height / 2}px)`;
  iris.hidden = false; title.textContent = `第${n}問`;
  act(title, { opacity: [0, 1], transform: ['scale(.7)', 'scale(1)'] }, 350, { delay: 200 });
  await act(iris, { transform: [`${at} scale(.2)`, `${at} scale(${Math.hypot(innerWidth, innerHeight) / 38})`] }, 520, { easing: 'ease-in' });
  await wait(450);
  if (id !== showId) return;
  enter(n);                                                // ここで stopShow も呼ばれ、演出の状態は片付く
  const now = showId;
  iris.hidden = false;
  act(title, { opacity: [1, 0] }, 300);
  act(iris, [{ transform: 'scale(60)', opacity: 1 }, { transform: 'scale(60)', opacity: 0 }], 380).then(() => { if (now === showId) iris.hidden = true; });
}
