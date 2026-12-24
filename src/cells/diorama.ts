// 問題の画面の舞台。自分が合成を見守り、1手ごとに跳ねる
import type { Context } from '@kt3k/cell';
import { calm } from '../act.ts';
import { $ } from '../dom.ts';
import { diorama } from '../diorama.ts';
import { asking, game } from '../game.ts';

export function Diorama({ el, query, subscribe }: Context) {
  let no = 0, count = 0;
  subscribe(game, g => {
    if (!g) return;
    if (g.no !== no) { no = g.no; const { ground, sky, tint } = diorama(no); el.innerHTML = ground; $('heaven').innerHTML = sky; $('play').style.setProperty('--w', tint); }
    else if (g.count > count && !calm) query('.hero')!.animate({ transform: ['none', 'scale(1.1,.86)', 'translateY(-13px)', 'none'] }, 380);
    count = g.count;
    el.classList.toggle('joy', g.won);                     // クリアすると、みんなで跳ねる
    el.classList.toggle('sad', g.stuck);
  });
  subscribe(asking, v => { el.classList.toggle('yield', v); });   // 白旗を上げる
}
