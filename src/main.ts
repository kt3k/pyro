import { mount, register } from '@kt3k/cell';
import { Debug } from './cells/debug.ts';
import { Circle } from './cells/circle.ts';
import { Helper } from './cells/helper.ts';
import { Count, Language, Resume, Road } from './cells/map.ts';
import { Diorama } from './cells/diorama.ts';
import { Front } from './cells/front.ts';
import { Goal, Message, Nav, Rules, Tools } from './cells/play.ts';
import { Lab } from './cells/lab.ts';
import { Mute } from './cells/mute.ts';
import { Stuck } from './cells/stuck.ts';
import { Story, Tale } from './cells/tale.ts';
import { Screens, Veil } from './cells/screens.ts';
import { DEFS } from './ink.ts';
import { came, dress } from './i18n.ts';
import { show } from './nav.ts';
import { S, save } from './progress.ts';
import { listen } from './sound.ts';
import { dawn } from './swap.ts';
import { tell } from './tale.ts';

// 画面の拡大縮小を止める。iPhone の Safari は viewport の指定だけでは止まらない
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

history.scrollRestoration = 'manual';                     // 地図の位置はこちらで決める
history.replaceState(null, '', location.pathname + location.search);   // 開いたときは必ず地図から

document.body.insertAdjacentHTML('afterbegin', `<div class="inks" aria-hidden="true">${DEFS}</div>`);   // どの画面の絵からも使う柄
dress();
listen();
register(Screens, 'js-screens');
register(Front, 'js-front');
register(Veil, 'js-veil');
register(Count, 'js-count');
register(Road, 'js-road');
register(Resume, 'js-resume');
register(Nav, 'js-nav');
register(Goal, 'js-goal');
register(Circle, 'js-circle');
register(Message, 'js-message');
register(Diorama, 'js-diorama');
register(Tools, 'js-tools');
register(Rules, 'js-rules');
register(Stuck, 'js-stuck');
register(Helper, 'js-helper');
register(Mute, 'js-mute');
register(Language, 'js-language');
register(Tale, 'js-tale');
register(Story, 'js-story');
register(Debug, 'js-debug');
register(Lab, 'js-lab');
mount();                                                   // フォントなどの読み込みを待たずに始める
show();
// 本を読んでいる途中で言語を替えたときは、その頁を開き直す。始まりの頁なら、もう見たことにする
const spot = came?.match(/^([\d,]+):(\d+)$/);
if (spot) {
  S.told = 1; save();
  tell(spot[1].split(',').map(Number), { cue: false, at: +spot[2] });
}
dawn();
