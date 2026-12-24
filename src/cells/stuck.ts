// 手詰まり。陣が割れて元素の光が消え、中央に「最初から」と「諦める」が浮かぶ
import type { Context } from '@kt3k/cell';
import { showing } from '../act.ts';
import { $ } from '../dom.ts';
import { forfeit, game, load } from '../game.ts';
import { say } from '../i18n.ts';
import { leave } from '../nav.ts';

const SETTLE = 650;                                        // 最後の合成と落下が終わるまで
const CRACKS = ['M4-6 12-24 6-38 20-56 16-74 27-94', 'M8 4 26 8 40 0 60 10 76 6 98 14', 'M-2 8-10 26-4 44-20 62-16 78-26 95', 'M-8-2-28-8-42 2-62-8-80-4-97-20', 'M20-56 38-62 48-78', 'M40 0 54-16 72-20', 'M-20 62-40 60-54 74', 'M-42 2-54 20-74 26'];

export function Stuck({ el, on, query, subscribe }: Context) {
  let timer: ReturnType<typeof setTimeout> | undefined, run = 0;
  const circle = $('circle');
  el.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${CRACKS.map((d, k) => `<path pathLength="100" class="${k < 4 ? 'big' : ''}" d="${d}"/>`).join('')}</svg>${'<i></i>'.repeat(12)}<div id="ways"><button id="again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M17.500 2.500V7H13"/></svg><b>${say('reset')}</b></button><button id="quit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 5.500 9 3 15 5.500 21.500 3V18.500L15 21 9 18.500 2.500 21ZM9 3V18.500M15 5.500V21"/></svg><b>${say('giveUp')}</b><small>${say('toMap')}</small></button></div>`;
  const plan = () => {
    const g = game.get();
    clearTimeout(timer);
    if (g?.stuck && !showing.get() && el.hidden) timer = setTimeout(() => {
      const keys = $('board').contains(document.activeElement);
      el.hidden = false; circle.classList.add('dead');
      if (keys) query('#again')!.focus();                  // キーボードで遊んでいるときは、そのまま押せるように
    }, SETTLE);
    if (!g?.stuck) { el.hidden = true; circle.classList.remove('dead'); }
    if (g && g.run !== run) { run = g.run; if (!g.retry) circle.classList.remove('fresh'); }
  };
  subscribe(game, plan);
  subscribe(showing, plan);
  on('click', '#quit', () => { forfeit(); leave(); });
  on('click', '#again', () => {
    load();
    circle.classList.remove('fresh'); circle.offsetWidth; circle.classList.add('fresh');   // 元素が灯り直す
  });
}
