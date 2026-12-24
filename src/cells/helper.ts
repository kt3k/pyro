// 錬金術師。手が止まったときや、やり直しが続いたときに現れ、灯を1つ使うごとに詳しいヒントをくれる
import type { Context } from '@kt3k/cell';
import { showing, screen } from '../act.ts';
import { HINTS, game, hint, hinted, lights } from '../game.ts';
import { say } from '../i18n.ts';

// 手が止まってから現れるまで。初めて挑んでいる間は出ず、やり直しが重なるほど早く来る
const WAIT = [Infinity, 25000, 25000, 8000];
const INK = '#120f18', RIM = '#cdb98a';
const line = (d: string, w = 1.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const fill = (d: string, c: string, w = 1.6) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`;
const HOOD = 'M20 58Q16 26 36 14 42 4 56 8 50 12 53 18 66 30 62 58 42 68 20 58Z', ROBE = 'M12 104Q12 70 24 56 42 66 60 56 74 68 76 104Z';
const ART = `<svg viewBox="0 0 110 104" aria-hidden="true"><defs><radialGradient id="lamp"><stop stop-color="#ffe9a8" stop-opacity=".9"/><stop offset=".4" stop-color="#f3b94e" stop-opacity=".35"/><stop offset="1" stop-color="#f3b94e" stop-opacity="0"/></radialGradient></defs>
<path d="${ROBE}${HOOD}" fill="${RIM}" stroke="${RIM}" stroke-width="5"/>${fill(ROBE, '#2d4a72')}${line('M20 100Q22 82 28 70M66 100Q66 84 60 72M44 104V74', 1.2)}${fill('M22 57Q42 70 62 57L58 68Q42 76 27 68Z', '#c99a3e')}
${fill(HOOD, '#4a76a8')}${line('M27 52Q24 32 38 22M57 24Q60 34 58 44', 1.1)}${fill('M29 50Q28 28 44 27 58 28 57 50 55 60 43 60 31 60 29 50Z', '#2a2030')}${fill('M32 46Q32 32 44 32 55 32 54 46 52 56 43 56 34 56 32 46Z', '#e8c39c', 1)}
<g class="eyes"><circle cx="39" cy="43" r="2.3" fill="${INK}"/><circle cx="49" cy="43" r="2.3" fill="${INK}"/></g>${line('M35 38Q38 35 41 37M47 37Q50 35 53 38', 1.5)}${fill('M44 45Q48 50 43 50Z', '#d49a78', .9)}${fill('M31 52Q37 48 43 52 49 48 56 52 56 70 43 78 31 70 31 52Z', '#efe6cf')}${line('M38 58Q38 66 42 72M48 58Q49 66 45 72', 1)}
<g class="lamp"><circle cx="92" cy="60" r="34" fill="url(#lamp)"/>${line('M70 84Q80 76 84 44', 9, RIM)}${line('M70 84Q80 76 84 44', 6)}${line('M70 84Q80 76 84 44', 3.4, '#4a76a8')}${line('M80 41Q88 34 92 44', 2, RIM)}${fill('M85 50 92 43 99 50Z', '#c99a3e')}${fill('M85 50H99V70H85Z', '#ffe9a8')}<path class="flame" d="M92 67Q86 62 91 54 98 60 92 67Z" fill="#f0782c"/>${fill('M83 70H101V74H83Z', '#c99a3e')}</g></svg>`;

export function Helper({ el, on, query, subscribe }: Context) {
  let timer: ReturnType<typeof setTimeout> | undefined, seen = 0, here = false;
  const button = el as HTMLButtonElement;
  el.innerHTML = `<span id="offer"><span></span><i></i></span>${ART}`;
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
    timer = setTimeout(() => { if (screen.get() === 'play' && !showing.get() && !game.get()!.won && lights()) come(true); }, ms);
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
  subscribe(hinted, h => { if (h) { paint(); button.disabled = !lights(); } });
  on('click', () => { if (here && !showing.get()) { hint(); paint(); } });
}
