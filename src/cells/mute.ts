// 音を出すか消すかの、鐘のボタン。地図、問題、タイトルにある
import type { Context } from '@kt3k/cell';
import { say } from '../i18n.ts';
import { sounding, toggle } from '../sound.ts';

export function Mute({ el, on, subscribe }: Context) {
  el.setAttribute('aria-label', say('sound'));
  subscribe(sounding, v => { el.setAttribute('aria-pressed', v + ''); });
  on('click', toggle);
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5V5M5 17.5Q7.5 15 7.5 10.5 7.5 5 12 5 16.5 5 16.5 10.5 16.5 15 19 17.5ZM10 20.5Q12 22 14 20.5"/><path class="wave" d="M3.5 7Q2 9.5 3 12.5M20.5 7Q22 9.5 21 12.5"/><path class="slash" d="M4 3.5 20 21"/></g></svg>';
}
