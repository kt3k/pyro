// 錬金術師。手が止まったときや、やり直しが続いたときに現れ、灯を1つ使うごとに詳しいヒントをくれる
import type { Context } from '@kt3k/cell';
import { showing, screen } from '../act.ts';
import { summon } from '../debug.ts';
import { HINTS, game, hint, hinted, lights } from '../game.ts';
import { say } from '../i18n.ts';
import { hooded } from '../master.ts';
import { play } from '../sound.ts';

// 手が止まってから現れるまで。初めて挑んでいる間は出ず、やり直しが重なるほど早く来る
const WAIT = [Infinity, 25000, 25000, 8000];

export function Helper({ el, on, query, subscribe }: Context) {
  let timer: ReturnType<typeof setTimeout> | undefined, seen = 0, here = false;
  const button = el as HTMLButtonElement;
  el.innerHTML = `<span id="offer"><span></span><i></i></span>${hooded}`;
  const paint = () => {
    query('#offer span')!.textContent = say('offer');
    query('#offer i')!.innerHTML = Array.from({ length: HINTS }, (_, k) => `<b${k < lights() ? ' class="on"' : ''}></b>`).join('');
    el.classList.toggle('spent', !lights());
    button.setAttribute('aria-label', say('helper', { n: lights() }));
  };
  const come = (yes: boolean) => {
    here = yes;
    el.classList.toggle('here', yes); button.disabled = !yes || !lights();
    if (yes) paint();
  };
  // ms 後に現れる。灯が残っていなければ来ない
  const call = (ms: number) => {
    clearTimeout(timer);
    if (ms === Infinity) return;
    timer = setTimeout(() => { if (screen.get() === 'play' && !showing.get() && !game.get()!.won && lights()) { come(true); play('helper'); } }, ms);
  };
  const plan = () => {
    const g = game.get();
    clearTimeout(timer);
    if (!g || g.won || g.stuck || showing.get()) return come(false);   // 手詰まりのときは、陣の中央にやり直しのボタンが出る
    if (!here) call(WAIT[Math.min(g.tries, WAIT.length - 1)]);
  };
  subscribe(game, g => {
    if (g && g.run !== seen) { seen = g.run; here = false; }
    come(false);                                           // 1手進めたら、いったん引っこむ
    plan();
  });
  subscribe(showing, plan);
  subscribe(summon, n => { if (n) { come(true); play('helper'); } });
  subscribe(hinted, h => { if (h) { paint(); button.disabled = !lights(); } });
  on('click', () => { if (here && !showing.get()) { hint(); paint(); play('hint'); } });
}
