// タイトル画面。「はじめる」を押すと、地図へ
import type { Context } from '@kt3k/cell';
import { showing } from '../act.ts';
import { setLang } from '../i18n.ts';
import { launch } from '../nav.ts';
import { bake, front, picture } from '../title.ts';

export function Front({ el, on, onUnmount, query, subscribe }: Context) {
  const main = document.querySelector('main')!;
  if (front.get()) el.innerHTML = picture();
  subscribe(front, yes => {
    el.hidden = !yes;
    main.inert = yes;                                      // 後ろの地図には、触れないようにしておく
    if (!yes) el.innerHTML = '';
  });
  if (front.get()) bake();
  addEventListener('resize', bake);
  onUnmount(() => removeEventListener('resize', bake));
  on('click', '#start', () => { if (!showing.get()) launch(); });
  on('change', '.lang', e => setLang((e.target as HTMLSelectElement).value, 'title'));
  el.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  query<HTMLElement>('#start')?.focus({ preventScroll: true });
}
