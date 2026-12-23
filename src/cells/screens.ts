// 画面全体。地図と問題の切り替えと、演出中の覆い
import type { Context } from '@kt3k/cell';
import { cleared } from '../game.ts';
import { advance, show } from '../nav.ts';
import { screen, showing, skip } from '../show.ts';

export function Screens({ onUnmount, query, subscribe }: Context) {
  subscribe(screen, s => { query('#play')!.hidden = s !== 'play'; query('#map')!.hidden = s !== 'map'; });
  subscribe(cleared, c => { if (c) advance(c); });
  addEventListener('hashchange', show);
  onUnmount(() => removeEventListener('hashchange', show));
}

export function Veil({ el, on, onUnmount, subscribe }: Context) {
  subscribe(showing, v => { el.hidden = !v; });
  on('click', skip);
  const key = (e: KeyboardEvent) => {
    if (showing.get() && ['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); skip(); }
  };
  addEventListener('keydown', key);
  onUnmount(() => removeEventListener('keydown', key));
}
