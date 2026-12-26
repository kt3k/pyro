// クリアから次の問題へ進むまでの演出
import { act, begin, cue, dusk, hurried, large, scene, screen, wait } from './act.ts';
import { $ } from './dom.ts';
import { COLOR, sprite } from './elements.ts';
import { ignite } from './enter.ts';
import { game, type cleared } from './game.ts';
import { cheer, travel } from './hero.ts';
import { say } from './i18n.ts';
import * as L from './logic.ts';
import { CAUGHT, after } from './plot.ts';
import { look, node, road, shape } from './road.ts';
import { tell } from './tale.ts';
import { unroll } from './unroll.ts';

export interface Next {
  enter(n: number): void;       // 次の問題を始める
  rest(n: number): void;        // 地図へ戻って止まる
}
export async function celebrate({ no: n, goal, opens, caught }: NonNullable<ReturnType<typeof cleared.get>>, { enter, rest }: Next) {
  const live = begin();
  await wait(620);                                         // 最後の合成と落下が終わるまで
  if (!live()) return;
  await sceneClear(goal, caught ? 'caught' : n === L.LAP ? 'freed' : goal ? 'success' : 'vanished');
  if (!live()) return;
  if (!opens && !caught) return rest(n);                   // 解き直しのときは地図で止まる
  const pages = caught ? [CAUGHT] : after(n);                                  // 世界の終わりには、物語が一頁進む
  let night: HTMLElement | undefined;
  if (pages.length) {                                      // 画面を暗転させて本を開き、読み終えたら、その暗がりから地図へ
    night = dusk();
    night.style.zIndex = '21';                             // 本の後ろ
    await act(night, { opacity: [0, 1] }, 700);
    await wait(150);
    if (!live()) return;
    await tell(pages);
    if (!live()) return;
  }
  if (caught) return rest(n);                              // 同じ円の前に戻る。もう一度選べる
  scene();
  await sceneRoad(n, goal, live, night);
  if (!live()) return;
  scene();
  await ignite(n + 1, live);
  if (live()) enter(n + 1);
}

// 1. 残った印が陣の中央で輝く
async function sceneClear(goal: number, word: 'caught' | 'freed' | 'success' | 'vanished') {
  const c = goal ? COLOR[L.fam(goal)] : '#e9e2ff', side = $('circle').clientWidth, fx = $('fx');
  const { w, cells } = game.get()!.stage, h = cells.length / w, size = $('board').clientWidth / w;
  fx.style.setProperty('--c', c);
  fx.innerHTML = '<div class="wave"></div>'.repeat(3) + '<div class="spark"></div>'.repeat(22) + `<div id="banner">${say(word)}</div>`;
  for (const e of $('board').querySelectorAll('.well,.way,.rock')) act(e, { opacity: [1, .12] }, 500);
  const t = $('board').querySelector<HTMLElement>('.tile:not(.gone)');
  if (t) {
    t.style.zIndex = '5';
    const K = 1.9;
    large(t, size, K, 700, {}, { padding: size * K * .1 + 'px' });
    act(t, { transform: [`${t.style.transform} scale(${1 / K})`, `translate(${(w - 1) / 2 * size}px,${(h - 1) / 2 * size}px)`] }, 700, { easing: 'cubic-bezier(.3,1.4,.5,1)' });
  }
  act($('ring'), { transform: ['rotate(0)', 'rotate(360deg)'] }, 2100);
  fx.querySelectorAll('.wave').forEach((e, k) => act(e, [{ transform: 'scale(.15)', opacity: 0 }, { opacity: .9, offset: .2 }, { transform: 'scale(1.25)', opacity: 0 }], 1000, { delay: 450 + k * 260, easing: 'ease-out' }));
  fx.querySelectorAll('.spark').forEach((e, k) => {
    const a = k * 2.4, d = side * (.32 + .22 * (k * 7 % 5) / 4), to = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`;
    act(e, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: to + ' scale(1)', opacity: 1, offset: .65 }, { transform: to + ' scale(0)', opacity: 0 }], 1300, { delay: 500 + k % 4 * 90, easing: 'cubic-bezier(.1,.7,.3,1)' });
  });
  act($('banner'), [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)' }], 450, { delay: 650, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  cue('gather'); cue('clear', hurried() ? 0 : 620);
  await wait(2500);
}

// 2. 地図に戻り、できた元素を荷物にしまう。光が道を走って錠を外し、自分が次の円まで歩く
async function sceneRoad(n: number, goal: number, live: () => boolean, night?: HTMLElement) {
  if (!night) await act($('play'), { opacity: [1, 0] }, 260);   // 本を読んでいたなら、もう暗い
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
  if (night) act(night, { opacity: [1, 0] }, 650);         // 閉じた巻物が浮かび上がり、そのまま開いていく
  await unroll(live, false, night ? 500 : 0);
  if (!live()) return;
  scene();                                                 // とばしたのは地図の組み立てまで
  const walker = document.createElement('div');
  walker.id = 'walker';
  walker.innerHTML = goal ? sprite(goal).replace(/<text.*<\/text>/, '') :   // 数字は問題番号と紛らわしいので出さない
    '<svg viewBox="-40 -40 80 80"><circle r="20" fill="#ffe39a"/></svg>';
  const at = (x: number, y: number, k = 1) => `translate(${x}px,${y}px) scale(${k})`, x0 = x(n), y0 = y(n);
  walker.style.transform = at(x0, y0);
  $('road').append(walker);
  act(walker, { transform: [at(x0, y0, .12), at(x0, y0 - 104)] }, 500, { easing: 'cubic-bezier(.3,1.3,.5,1)' });   // 円から頭の上へ
  cue('pop', 0, 3);
  await wait(430);
  if (!live()) return;
  from.classList.replace('now', 'clear'); flash(n);
  act(walker, [{ transform: at(x0, y0 - 104), opacity: 1 }, { transform: at(x0, y0 - 112, .88), offset: .4 }, { transform: at(x0, y0 - 24, .12), opacity: 1, offset: .98 }, { transform: at(x0, y0 - 24, 0), opacity: 0 }], 560);
  cue('stow', 430); cheer(430);
  await wait(1050);
  if (!live()) return;

  $('road').querySelector(':scope>svg')!.insertAdjacentHTML('beforeend', `<path id="step" d="${step(n + 1)}"/>`);
  const line = document.querySelector<SVGPathElement>('#step')!, len = line.getTotalLength();
  line.style.strokeDasharray = `${len} ${len}`;
  cue('thread');
  await act(line, { strokeDashoffset: [len, 0] }, 650);
  if (!live()) return;
  const lock = to.querySelector('.lock')!;
  act(to, { transform: ['translateX(0)', 'translateX(-5px)', 'translateX(5px)', 'translateX(-4px)', 'translateX(0)'] }, 320);
  cue('rattle');
  await wait(320);
  if (!live()) return;
  act(lock.querySelector('.bow')!, { transform: ['rotate(0)', 'rotate(50deg)'] }, 200);
  act(lock, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-10px)', opacity: 1, offset: .35 }, { transform: 'translateY(46px) rotate(35deg)', opacity: 0 }], 650, { delay: 180, easing: 'ease-in' });
  cue('unlock', 60);
  await wait(260);
  if (!live()) return;
  to.disabled = false; to.classList.add('now'); flash(n + 1);
  act(to, { transform: ['scale(.7)', 'scale(1.2)', 'scale(1)'] }, 450);
  await wait(650);
  if (!live()) return;

  look(to, hurried() ? 'auto' : 'smooth');
  await travel(n + 1, 1700);
  await wait(350);
}
