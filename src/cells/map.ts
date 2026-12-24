// 地図。下から上へ登る一本道で、クリアすると次の円が開く
import type { Context } from '@kt3k/cell';
import { DEBUG } from '../debug.ts';
import { DEFS } from '../ink.ts';
import { hero, whereabouts } from '../hero.ts';
import { LANGS, lang, say, setLang } from '../i18n.ts';
import { pick } from '../nav.ts';
import { frontier, isDone } from '../progress.ts';
import { road, shape } from '../road.ts';
import { showing } from '../act.ts';
import { prepare } from '../stages.ts';
import * as World from '../world.ts';

const LOCK = '<svg class="lock" viewBox="0 0 20 24" aria-hidden="true"><path class="bow" d="M5 12V7a5 5 0 0 1 10 0v5"/><rect x="1" y="11" width="18" height="12" rx="2.5"/><circle class="hole" cx="10" cy="17" r="2"/></svg>';

export function Road({ el, on, onUnmount, subscribe }: Context) {
  let W = 0;                                               // 描いたときの幅
  on('click', '.node', e => pick(+(e.target as Element).closest<HTMLElement>('.node')!.dataset.n!));
  subscribe(road, r => {
    if (!r) return;
    const { now } = r;
    W = el.clientWidth;
    const { places, last, tall, x, y, path } = shape(W, now), me = whereabouts(now);
    let html = `<div class="inks" aria-hidden="true">${DEFS}</div>` + World.scenes(places) + `<p id="more">${say('more')}</p>`;
    html += `<svg viewBox="0 0 ${W} ${tall}" aria-hidden="true"><path d="${path(last)}"/><path id="trail" d="${path(last)}"/><path id="lit" d="${path(now)}"/></svg>`;
    for (let n = 1; n <= last; n++) {
      const open = n === now || isDone(n) || DEBUG && !showing.get();   // 演出中は錠が要るので、デバッグでも閉じておく
      html += `<button class="node${n === now ? ' now' : isDone(n) ? ' clear' : ''}${n === me ? ' on' : ''}" data-n="${n}" style="left:${x(n)}px;top:${y(n)}px" aria-label="${say('stage', { n })}${n !== now && isDone(n) ? ', ' + say('isDone') : open ? '' : ', ' + say('isLocked')}"${open ? '' : ' disabled'}>${n}${open ? '' : LOCK}</button>`;
    }
    html += hero(me, { x, y });
    el.style.height = tall + 'px';
    el.innerHTML = html;
    prepare(now);
  });

  const fit = () => { if (W && !showing.get() && el.offsetParent && el.clientWidth !== W) road.update({ now: frontier() }); };
  subscribe(showing, fit);                                 // 演出中に幅が変わっていたら、終わってから描き直す
  const resize = new ResizeObserver(fit);
  resize.observe(document.querySelector('main')!);
  onUnmount(() => resize.disconnect());
}

export function Count({ el, subscribe }: Context) {
  subscribe(road, () => { el.textContent = say('count', { n: frontier() - 1 }); });
}

export function Resume({ el, on, subscribe }: Context) {
  on('click', () => pick(frontier()));
  subscribe(road, r => { if (r) el.textContent = say('play', { n: r.now }); });
}

export function Language({ el, on }: Context) {
  on('change', () => setLang((el as HTMLSelectElement).value));
  return Object.entries(LANGS).map(([code, { name }]) => `<option value="${code}" lang="${code}"${code === lang ? ' selected' : ''}>${name}</option>`).join('');
}
