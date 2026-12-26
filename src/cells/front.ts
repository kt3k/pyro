// タイトル画面。「はじめる」を押すと、地図へ
import type { Context } from '@kt3k/cell';
import { showing } from '../act.ts';
import { came } from '../i18n.ts';
import { launch } from '../nav.ts';
import { rise } from '../rise.ts';
import { swap } from '../swap.ts';
import { bake, front, picture } from '../title.ts';

export function Front({ el, on, onUnmount, query, subscribe }: Context) {
  const main = document.querySelector('main')!;
  if (front.get()) el.innerHTML = picture();
  subscribe(front, yes => {
    el.hidden = !yes;
    main.inert = yes;                                      // 後ろの地図には、触れないようにしておく
    if (!yes) el.innerHTML = '';
  });
  // 組み上がる間は元の絵を使うので、焼くのは終わってから。言語を替えて戻ってきたときは、すぐ出す
  // 最初の画面を出す show() が演出を打ち切るので、その後（描かれる前）に始める
  let built = false;
  const fit = () => { if (built) bake(); };
  if (front.get()) Promise.resolve().then(() => came ? undefined : rise()).then(() => { built = true; bake(); });
  addEventListener('resize', fit);
  onUnmount(() => removeEventListener('resize', fit));
  on('click', '#start', () => { if (!showing.get()) launch(); });
  on('change', '.lang', e => swap((e.target as HTMLSelectElement).value, 'title'));
  el.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  query<HTMLElement>('#start')?.focus({ preventScroll: true });
}
