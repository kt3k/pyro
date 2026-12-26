// 言語の切り替え。暗くしてから読み直し、読み込めたら暗がりから出す。読み込む間の黒い幕は、index.html の先頭で掛けている
import { calm, dusk } from './act.ts';
import { came, setLang } from './i18n.ts';

export async function swap(to: string, back?: string) {
  if (!calm) await dusk().animate({ opacity: [0, 1] }, { duration: 260, fill: 'both' }).finished;
  setLang(to, back);
}
export function dawn() {
  document.documentElement.classList.remove('dark');
  if (!came || calm) return;
  const night = dusk();
  night.animate({ opacity: [1, 0] }, { duration: 420, delay: 60, fill: 'both', easing: 'ease-out' }).finished.then(() => night.remove());
}
