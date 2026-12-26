// 物語の本。紙をめくりながら読む。演出の途中にも、地図の本のボタンからも開く
import type { Context } from '@kt3k/cell';
import { calm, showing } from '../act.ts';
import { picker, say, words } from '../i18n.ts';
import { flourish, page } from '../pages.ts';
import { read } from '../plot.ts';
import { S, frontier } from '../progress.ts';
import { open, tell } from '../tale.ts';
import { front } from '../title.ts';
import { swap } from '../swap.ts';
import { play } from '../sound.ts';

const RTL = document.documentElement.dir === 'rtl', TURN = 620, EASE = 'cubic-bezier(.4,.1,.3,1)';
const sheet = (n: number) => `<article class="sheet"><div class="plate">${flourish}${page(n)}${flourish}</div><p>${words.tale[n]}</p></article>`;

export function Tale({ el, on, onUnmount, query, subscribe }: Context) {
  const main = document.querySelector('main')!;
  let at = 0, since = 0, from: Element | null = null, now: Element | null = null;   // now は、いま開いている紙
  const paint = () => {
    const { pages } = open.get()!;
    query('#leaf')!.textContent = `${at + 1} / ${pages.length}`;
    query<HTMLButtonElement>('#prev')!.disabled = !at;
  };
  // 進むときは今の紙をめくり上げ、戻るときは前の紙をかぶせる
  const turn = (d: 1 | -1) => {
    if (closing) return;
    const book = open.get()!, sheets = query('#sheets')!, to = at + d;
    if (to < 0) return;
    if (to >= book.pages.length) return close();
    at = to;
    play('page');
    for (const e of [...sheets.children]) if (e !== now) e.remove();   // めくりかけの紙は片づける
    const old = now!;
    old.getAnimations().forEach(a => a.cancel());
    sheets.insertAdjacentHTML(d > 0 ? 'afterbegin' : 'beforeend', sheet(book.pages[at]));
    now = d > 0 ? sheets.firstElementChild : sheets.lastElementChild;
    paint();
    if (calm) return old.remove();
    const flat = { transform: 'perspective(1400px) rotateY(0)', filter: 'brightness(1)' }, up = { transform: `perspective(1400px) rotateY(${RTL ? '' : '-'}100deg)`, filter: 'brightness(.55)' };
    const moving = d > 0 ? old : now!;
    moving.animate(d > 0 ? [flat, up] : [up, flat], { duration: TURN, easing: EASE, fill: 'both' }).finished.then(() => old.remove(), () => {});
  };
  let closing: Animation | undefined;
  // 静かに消える。地図から開いた本は手早く。at once なら、すぐに片づける
  const close = (atOnce = false) => {
    const book = open.get();
    if (!book || closing && !atOnce) return;
    const end = () => {
      if (open.get() !== book) return;
      open.update(null);
      book.done();
    };
    if (!closing) play('shut');
    if (atOnce || calm) return end();
    closing = el.animate({ opacity: [1, 0] }, { duration: book.cue ? 550 : 220, easing: 'ease-in', fill: 'both' });
    closing.finished.then(end, () => {});
  };
  subscribe(open, book => {
    el.hidden = !book;
    main.inert = !!book || front.get();                    // 後ろの画面には、触れないようにしておく
    closing?.cancel(); closing = undefined;
    if (!book) {
      el.innerHTML = '';
      if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
      from = null;
      return;
    }
    play('open');
    at = book.at; since = performance.now(); from = book.cue ? null : document.activeElement;
    el.innerHTML = `<button id="shut" aria-label="${say('close')}">✕</button>${picker()}<div id="sheets" aria-live="polite">${sheet(book.pages[at])}</div>
<div id="turn"><button id="prev" aria-label="${say('prev')}">‹</button><span id="leaf"></span><button id="next" aria-label="${say('next')}">›</button></div>`;
    now = query('#sheets')!.firstElementChild;
    paint();
    if (!calm) el.animate({ opacity: [0, 1] }, 500);
    if (!calm && book.cue) {                               // 本が起き上がり、挿絵、文、ボタンの順に現れる
      const rise = (s: string, frames: Keyframe[], delay: number, duration: number) => { for (const e of el.querySelectorAll(s)) e.animate(frames, { delay, duration, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); };
      rise('#sheets', [{ transform: 'perspective(1200px) translateY(90px) rotateX(38deg) scale(.86)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'perspective(1200px) translateY(0) rotateX(0) scale(1)', opacity: 1 }], 200, 850);
      rise('.plate', [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], 700, 600);
      rise('.sheet p', [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 1050, 500);
      rise('#turn,#shut,.lang', [{ opacity: 0 }, { opacity: 1 }], 1250, 400);
    }
    el.focus({ preventScroll: true });
  });
  subscribe(showing, v => { if (!v && open.get()?.cue) close(true); });   // 途中で「戻る」が押されたら、本も閉じる
  on('click', e => {
    if (performance.now() - since < 350 || (e.target as Element).closest('.lang')) return;           // 開く前の勢いで押したぶんは無視
    const button = (e.target as Element).closest('button')?.id;
    if (button === 'shut') close(); else turn(button === 'prev' ? -1 : 1);
  });
  on('change', '.lang', e => swap((e.target as HTMLSelectElement).value, `${open.get()!.pages}:${at}`));   // 読み直した後は、同じ頁から
  const key = (e: KeyboardEvent) => {
    if (!open.get() || e.key !== 'Escape' && (e.target as Element).closest?.('.lang')) return;   // 言語の欄では、矢印は選択に使う
    if (e.key === 'Escape') close();
    else if ((e.key === 'Enter' || e.key === ' ') && !(e.target as Element).closest?.('#tale button')) turn(1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') turn((e.key === 'ArrowRight') !== RTL ? 1 : -1);
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });   // 演出をとばすキーと取り合わないように
  addEventListener('keydown', key, true);
  onUnmount(() => removeEventListener('keydown', key, true));
  el.addEventListener('wheel', e => e.preventDefault(), { passive: false });
}

// 地図の上の、本のボタン。見たことのある頁を、はじめから読み返せる
export function Story({ el, on }: Context) {
  el.setAttribute('aria-label', say('story'));
  on('click', () => { if (!showing.get()) tell(read(frontier() - 1, !!S.caught), { cue: false }); });
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 2.500 4.500V19Q8 17.500 12 20.500 16 17.500 21.500 19V4.500Q16 3 12 6ZM12 6V20.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><path d="M5.500 8.500Q8 8 9.500 9M5.500 12Q8 11.500 9.500 12.500M18.500 8.500Q16 8 14.500 9M18.500 12Q16 11.500 14.500 12.500" fill="none" stroke="currentColor" stroke-width="1.200"/></svg>';
}
