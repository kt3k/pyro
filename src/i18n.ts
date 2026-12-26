// 表示する言語。端末の設定に合わせ、地図の右上で選び直せる。使う言語の文だけを読み込む
import type { words as ja } from './locales/ja.ts';

type Text = 'stage' | 'count' | 'play' | 'more' | 'goal' | 'only' | 'none' | 'noneSub' | 'reset' | 'giveUp' | 'toMap' | 'start' | 'skip'
  | 'rules' | 'r1' | 'r2' | 'r3' | 'nothing' | 'how' | 'tip1' | 'tip2' | 'tip3' | 'tip4' | 'tip5' | 'tip6' | 'tip7' | 'tied'
  | 'choose' | 'take' | 'free' | 'caught' | 'freed'              // 天球の終わりの、2つの結末
  | 'noPair' | 'over' | 'made' | 'gone' | 'cleared' | 'stuck' | 'dead'
  | 'offer' | 'helper' | 'h1' | 'h2' | 'h3' | 'left' | 'right' | 'up' | 'down'      // 錬金術師の言葉
  | 'success' | 'vanished' | 'isDone' | 'isLocked' | 'label' | 'story' | 'sound' | 'close' | 'next' | 'prev';
export type Words = Record<Text, string> & { shapes: string[]; worlds: string[]; tale: string[] };

const LATIN = 'Alegreya:wght@500;800';
export const LANGS: Record<string, { name: string; font: string; load: () => Promise<{ words: typeof ja }> }> = {
  ja: { name: '日本語', font: 'Kaisei+Tokumin:wght@500;800', load: () => import('./locales/ja.ts') },
  en: { name: 'English', font: LATIN, load: () => import('./locales/en.ts') },
  ko: { name: '한국어', font: 'Gowun+Batang:wght@400;700', load: () => import('./locales/ko.ts') },
  'zh-CN': { name: '简体中文', font: 'Noto+Serif+SC:wght@500;800', load: () => import('./locales/zh-CN.ts') },
  'zh-TW': { name: '繁體中文', font: 'Noto+Serif+TC:wght@500;800', load: () => import('./locales/zh-TW.ts') },
  es: { name: 'Español', font: LATIN, load: () => import('./locales/es.ts') },
  fr: { name: 'Français', font: LATIN, load: () => import('./locales/fr.ts') },
  de: { name: 'Deutsch', font: LATIN, load: () => import('./locales/de.ts') },
  it: { name: 'Italiano', font: LATIN, load: () => import('./locales/it.ts') },
  pt: { name: 'Português', font: LATIN, load: () => import('./locales/pt.ts') },
  nl: { name: 'Nederlands', font: LATIN, load: () => import('./locales/nl.ts') },
  pl: { name: 'Polski', font: LATIN, load: () => import('./locales/pl.ts') },
  ru: { name: 'Русский', font: LATIN, load: () => import('./locales/ru.ts') },
  hi: { name: 'हिन्दी', font: 'Noto+Serif+Devanagari:wght@500;800', load: () => import('./locales/hi.ts') },
  ar: { name: 'العربية', font: 'Noto+Naskh+Arabic:wght@500;700', load: () => import('./locales/ar.ts') },
};

// 端末の希望を上から見て、最初に合うもの。合うものがなければ英語
export function choose(wanted: readonly string[]): string {
  for (const w of wanted) {
    const tag = w.toLowerCase(), [base] = tag.split('-');
    if (base === 'zh') return /hant|tw|hk|mo/.test(tag) ? 'zh-TW' : 'zh-CN';
    if (LANGS[base]) return base;
  }
  return 'en';
}

const KEY = 'pyro-lang';
let saved: string | null = null;
try { saved = localStorage.getItem(KEY); } catch {}
export const lang = saved && LANGS[saved] ? saved : choose(navigator.languages ?? [navigator.language]);
export const words: Words = (await LANGS[lang].load()).words;
export const say = (key: Text, vars: Record<string, string | number> = {}) => words[key].replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

// 言語を替えると読み直すので、元の場所を1回だけ覚えておく。'map'、'title'、または読んでいた本の「頁の番号の並び:何枚目か」
const BACK = 'pyro-in';
export const came: string | null = (() => {
  try { const back = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); return back; } catch { return null; }
})();
export function setLang(to: string, back = 'map') {
  try { localStorage.setItem(KEY, to); } catch {}
  try { sessionStorage.setItem(BACK, back); } catch {}
  location.reload();
}
// 言語を選ぶ欄の中身
export const choices = () => Object.entries(LANGS).map(([code, { name }]) => `<option value="${code}" lang="${code}"${code === lang ? ' selected' : ''}>${name}</option>`).join('');
export const picker = () => `<select class="lang" aria-label="Language">${choices()}</select>`;
// ページ全体を言語に合わせる。HTML の data-t の所に文を入れる
export function dress() {
  const root = document.documentElement, { font } = LANGS[lang], link = document.createElement('link');
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  root.style.setProperty('--font', `"${font.split(':')[0].replaceAll('+', ' ')}"`);
  link.rel = 'stylesheet'; link.href = `https://fonts.googleapis.com/css2?family=${font}&display=swap`;
  document.head.append(link);
  for (const e of document.querySelectorAll<HTMLElement>('[data-t]')) e.textContent = say(e.dataset.t as Text);
  for (const e of document.querySelectorAll<HTMLElement>('[data-label]')) e.setAttribute('aria-label', say(e.dataset.label as Text));
}
