// 中央に「最初から」と「諦める」を浮かべる。手詰まりでは陣が割れて元素の光が消え、自分から諦めたときは灯りが静かに落ちる
import type { Context } from '@kt3k/cell';
import { calm, screen, showing } from '../act.ts';
import { $ } from '../dom.ts';
import { asking, forfeit, game, hinted, load } from '../game.ts';
import { say } from '../i18n.ts';
import { leave } from '../nav.ts';
import { play } from '../sound.ts';

const SETTLE = 420;                                        // 最後の合成と落下が終わるまで
const CRACKS = ['M4-6 12-24 6-38 20-56 16-74 27-94', 'M8 4 26 8 40 0 60 10 76 6 98 14', 'M-2 8-10 26-4 44-20 62-16 78-26 95', 'M-8-2-28-8-42 2-62-8-80-4-97-20', 'M20-56 38-62 48-78', 'M40 0 54-16 72-20', 'M-20 62-40 60-54 74', 'M-42 2-54 20-74 26'];

export function Stuck({ el, on, query, subscribe }: Context) {
  let timer: ReturnType<typeof setTimeout> | undefined, run = 0;
  const circle = $('circle');
  el.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${CRACKS.map((d, k) => `<path pathLength="100" class="${k < 4 ? 'big' : ''}" d="${d}"/>`).join('')}</svg><div id="ways"><button id="again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M17.500 2.500V7H13"/><path d="M12 8L13 11 16 12 13 13 12 16 11 13 8 12 11 11Z" stroke="none" fill="currentColor"/></svg><b>${say('reset')}</b></button><button id="quit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 5.500 9 3 15 5.500 21.500 3V18.500L15 21 9 18.500 2.500 21ZM9 3V18.500M15 5.500V21" stroke-width="1.6"/><path d="M5 16Q7 9 11 13T19 7" stroke-dasharray="1 2" stroke-width="1.4"/></svg><b>${say('giveUp')}</b><small>${say('toMap')}</small></button></div>`;
  let fade: Animation | undefined;                         // 消えていく途中
  const appear = () => {
    fade?.cancel(); fade = undefined;
    el.inert = el.hidden = false;
    el.classList.toggle('asked', asking.get());
  };
  const vanish = () => {
    if (el.hidden || fade) return;
    if (calm) { el.hidden = true; return; }
    el.inert = true;                                       // 消える間は押せない。下の盤面には触れる
    fade = el.animate({ opacity: [1, 0] }, { duration: 200, fill: 'both' });
    fade.finished.then(() => { el.hidden = true; fade?.cancel(); fade = undefined; }, () => {});
  };
  const plan = () => {
    const g = game.get();
    clearTimeout(timer);
    if (g?.stuck && !showing.get() && (el.hidden || fade)) timer = setTimeout(() => {
      if (screen.get() !== 'play') return;                 // もう地図へ離れている
      const keys = $('board').contains(document.activeElement);
      appear(); circle.classList.add('dead');
      play('crack');
      if (keys) query('#again')!.focus();                  // キーボードで遊んでいるときは、そのまま押せるように
    }, SETTLE);
    if (!g?.stuck) { if (asking.get()) appear(); else vanish(); circle.classList.remove('dead'); }
    circle.classList.toggle('rest', !g?.stuck && asking.get());
    if (g && g.run !== run) { run = g.run; if (!g.retry) circle.classList.remove('fresh'); }
  };
  subscribe(game, plan);
  subscribe(showing, plan);
  subscribe(asking, yes => {
    const keys = document.activeElement?.matches('#resign:focus-visible');
    plan();
    if (yes) play('ask');
    if (yes && keys) query('#again')!.focus();
  });
  subscribe(hinted, h => { if (h) asking.update(false); });
  // ボタンの外を押すと、やめて続きに戻る
  on('click', e => { if (asking.get() && !(e.target as Element).closest('#ways')) asking.update(false); });
  const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' && asking.get()) { asking.update(false); $('resign').focus(); } };
  document.addEventListener('keydown', escape);
  on('click', '#quit', () => { forfeit(); leave(); });
  on('click', '#again', () => {
    load(); play('relight');
    circle.classList.remove('fresh'); circle.offsetWidth; circle.classList.add('fresh');   // 元素が灯り直す
  });
}
