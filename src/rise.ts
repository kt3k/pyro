// タイトルを開いたときの演出。スタジオのロゴのあと、何もない暗がりに石壁が浮かび、窓、梁、棚、道具が次々に収まって工房が組み上がり、
// 大釜が落ちてきて火が入り、元素と題字と自分がそろう。
// 絵は title.ts が描いたものを、その場で部品に切り分けて使う。順番と大きさだけで見分けるので、絵を描き直しても動く
import { act as move, begin, calm, cue, scene, stopShow, wait } from './act.ts';
import { $ } from './dom.ts';
import { studio } from './studio.ts';

const W = 390, H = 700, RIM = 485;                         // 絵の幅と高さ、釜の口の高さ
const OUT = 'cubic-bezier(.2,.8,.3,1)', POP = 'cubic-bezier(.3,1.5,.5,1)', FALL = 'cubic-bezier(.5,0,.9,.6)';
const HOLD = 300;                                          // 何も出さずにおく時間。下の時刻は、どれもこの後から数える
const LAND = 1800, WORD = 2380, READY = 3250;              // 釜が着地する時、題字が落ち始める時、ボタンが出る時

type Kind = 'ground' | 'window' | 'beam' | 'hang' | 'board' | 'ware' | 'ring' | 'prop' | 'late';
interface Piece { kind: Kind; row: number; art: string[]; l: number; t: number; r: number; b: number }

// 工房の絵を、重なる順のまま部品に分ける。画面の外のものは捨てる
function sort(room: SVGSVGElement): Piece[] {
  const box = room.getBoundingClientRect(), k = box.width / W, out: Piece[] = [];
  const vl = -box.left / k, vt = -box.top / k, vr = vl + innerWidth / k, vb = vt + innerHeight / k;
  let part: 'wall' | 'ceiling' | 'shelf' | 'floor' = 'wall', row = 0, edge = { l: NaN, t: NaN }, props = false;
  for (const e of room.children) {
    if (e.tagName === 'defs' || e.tagName === 'clipPath') continue;
    const q = e.getBoundingClientRect(), l = (q.left - box.left) / k, t = (q.top - box.top) / k, r = l + q.width / k, b = t + q.height / k;
    const wide = r - l > 1000, plank = wide && b - t < 60;
    let kind: Kind;
    if (wide && !plank) { kind = 'ground'; if (part === 'shelf') part = 'floor'; }
    else if (part === 'floor') { props ||= e.tagName === 'g'; kind = !props ? wide ? 'ground' : 'ring' : e.tagName === 'g' ? 'prop' : 'late'; }
    else if (plank) {
      part = part === 'wall' || part === 'ceiling' && t < 60 ? 'ceiling' : 'shelf';
      kind = part === 'ceiling' ? 'beam' : 'board';
      if (kind === 'board' && !(Math.abs(t - edge.t) < 30 && Math.abs(l - edge.l) < 100)) { row++; edge = { l, t }; }
    } else kind = part === 'wall' ? 'window' : part === 'ceiling' ? 'hang' : e.tagName === 'g' ? 'ware' : 'board';
    if (r < vl || l > vr || b < vt || t > vb) continue;
    const last = out.at(-1);
    const joins = last && last.kind === kind && last.row === row && (kind === 'ware' ? last.art.length < 3 : !['hang', 'prop'].includes(kind));
    const p = joins ? last : { kind, row, art: [], l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
    if (!joins) out.push(p);
    p.art.push(e.outerHTML);
    // 線の太さの分だけ広く取り、画面からはみ出す分は切る
    p.l = Math.min(p.l, Math.max(l - 6, vl - 60)); p.t = Math.min(p.t, Math.max(t - 6, vt - 60)); p.r = Math.max(p.r, Math.min(r + 6, vr + 60)); p.b = Math.max(p.b, Math.min(b + 6, vb + 60));
  }
  return out;
}

export async function rise() {
  const stage = $('front').querySelector<HTMLElement>('.stage'), room = stage?.querySelector<SVGSVGElement>('.still');
  if (!stage || !room || calm) return;
  const live = begin(), k = stage.clientWidth / W, at = (x: number, y: number, more = '') => `translate(${x * k}px,${y * k}px)${more}`;
  const all = (s: string) => [...stage.querySelectorAll<HTMLElement>(s)];
  const start = stage.querySelector<HTMLButtonElement>('#start')!, picker = $('front').querySelector('.lang'), hint = $('veil').firstElementChild!;
  const act = (e: Element, frames: Keyframe[] | PropertyIndexedKeyframes, ms: number, opt: KeyframeAnimationOptions = {}) => move(e, frames, ms, { ...opt, delay: HOLD + (opt.delay as number ?? 0) });
  start.disabled = true;
  move(hint, { opacity: [0, 0] }, 1);                      // ロゴの間は、案内も出さない。押せば工房の場面へ進む
  const night = await studio($('front'));
  if (!live()) return;
  scene();
  // 湯気や泡は CSS で動き続けている。上から隠すだけでは消えない端末があるので、出番まで動き自体を止めておく
  const hazy = all('.glow,.vapor'), bubbly = all('.steam,.boil');
  for (const e of [...hazy, ...bubbly]) e.style.animation = 'none';
  act(night, { opacity: [1, 0] }, 250, { delay: -HOLD });
  act(hint, { opacity: [0, 1] }, 300, { delay: 500 });

  const pieces = sort(room);
  room.insertAdjacentHTML('afterend', pieces.map(({ art, l, t, r, b }) =>
    `<svg class="piece" aria-hidden="true" viewBox="${l} ${t} ${r - l} ${b - t}" style="left:${l / W * 100}%;top:${t / H * 100}%;width:${(r - l) / W * 100}%;height:${(b - t) / H * 100}%;overflow:hidden;will-change:transform">${art.join('')}</svg>`).join(''));
  room.style.opacity = '0';                                // 柄の定義はここにある。visibility や display で隠すと、柄まで消える

  const count: Record<string, number> = {}, els = all('.piece');
  pieces.forEach(({ kind, row, l, r }, i) => {
    const e = els[i], n = count[kind + row] = (count[kind + row] ?? -1) + 1, from = (l + r) / 2 < W / 2 - 20 || (l + r) / 2 < W / 2 + 20 && row % 2 ? -1 : 1, shelf = 520 + row * 120;
    const origin = (o: string) => { e.style.transformOrigin = o; };
    if (kind === 'ground') act(e, { opacity: [0, 1] }, 450);
    else if (kind === 'window') { origin('50% 100%'); act(e, [{ transform: 'scale(.5,0)', opacity: 1 }, { transform: 'scale(1.03,1.07)', offset: .6 }, { transform: 'scale(.99,.98)', offset: .8 }, { transform: 'none', opacity: 1 }], 650, { delay: 200 }); }
    else if (kind === 'beam') act(e, [{ transform: at(0, -160) }, { transform: 'none' }], 420, { delay: 320, easing: POP });
    else if (kind === 'hang') { origin('50% 0'); const d = n % 2 ? 1 : -1; act(e, [{ transform: at(0, -240) }, { transform: `rotate(${13 * d}deg)`, offset: .4 }, { transform: `rotate(${-8 * d}deg)`, offset: .6 }, { transform: `rotate(${4 * d}deg)`, offset: .8 }, { transform: 'none' }], 1100, { delay: 480 + n % 6 * 70 }); }
    else if (kind === 'board') act(e, [{ transform: `translateX(${from * 104}%)` }, { transform: 'none' }], 440, { delay: shelf, easing: OUT });
    else if (kind === 'ware') { origin('50% 100%'); act(e, [{ transform: at(0, -26, ' scale(.2)'), opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'scale(1.06,.9)', offset: .65 }, { transform: 'none', opacity: 1 }], 380, { delay: shelf + 300 + n * 55, easing: 'ease-out' }); }
    else if (kind === 'ring') act(e, [{ transform: 'scale(.1) rotate(-20deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 480, { delay: 1000, easing: OUT });   // 釜が落ちてくる所に、陣が広がる
    else if (kind === 'prop') { origin('50% 100%'); act(e, [{ transform: 'scale(.3,0)' }, { transform: 'none' }], 340, { delay: 1180 + n * 45, easing: POP }); }
    else act(e, { opacity: [0, 1] }, 300, { delay: LAND + 100 });
  });

  // 大釜が落ちてきて、着地で画面が揺れ、火が入る
  const pan = all('.cauldron')[0];
  pan.style.transformOrigin = '50% 92%';
  act(pan, [{ transform: at(0, -760), offset: 0, easing: FALL }, { transform: 'none', offset: .52 }, { transform: 'scale(1.09,.86)', offset: .62 }, { transform: at(0, -9, ' scale(.98,1.04)'), offset: .8 }, { transform: 'none', offset: 1 }], 940, { delay: LAND - 489 });
  act(stage, [0, 1, -.8, .6, -.4, .2, 0].map((n, q) => ({ transform: at((q % 2 ? 1 : -1) * n * 3, n * 9) })), 380, { delay: LAND, easing: 'linear', fill: 'none' });
  all('.bit').slice(0, 16).forEach((e, q) => {             // 足もとから火の粉が散る
    const d = q % 2 ? 1 : -1, x = d * (70 + q * 7), y = 150;
    e.style.setProperty('--c', ['#ffb84a', '#ff7a2a', '#ffe39a'][q % 3]);
    act(e, [{ transform: at(x, y), opacity: 1 }, { transform: at(x + d * (30 + q * 5), y - 40 - q * 23 % 60), opacity: 1, offset: .5, easing: 'ease-in' }, { transform: at(x + d * (50 + q * 9), y + 20, ' scale(.4)'), opacity: 0 }], 520, { delay: LAND, easing: 'ease-out', fill: 'forwards' });
  });
  act(all('.brew')[0], { opacity: [0, 1] }, 420, { delay: LAND + 180 });
  all('.lick').forEach((e, n) => act(e, { opacity: [0, 1] }, 160, { delay: LAND + 90 + Math.abs(n - 4) * 45 }));
  for (const e of hazy) act(e, [{ opacity: 0 }, { opacity: +getComputedStyle(e).opacity }], 500, { delay: LAND + 200 });
  wait(HOLD + LAND + 600).then(() => { for (const e of bubbly) e.style.animation = ''; });

  // 釜の中から三つの元素が飛び出して、宙に浮く
  all('.jewel').forEach((e, n) => {
    const x = 195 - (e.offsetLeft + e.offsetWidth / 2) / k, y = RIM - (e.offsetTop + e.offsetHeight / 2) / k;
    act(e, [{ transform: at(x, y, ' scale(.2) rotate(-200deg)'), opacity: 0 }, { transform: at(x * .7, y * .4, ' scale(.7) rotate(-120deg)'), opacity: 1, offset: .25 }, { transform: at(-x * .06, -58, ' scale(1.15) rotate(-20deg)'), offset: .62 }, { transform: 'none', opacity: 1 }], 640, { delay: LAND + 280 + n * 120, easing: 'ease-out' });
  });

  // 題字が一文字ずつ落ちてきて、はまる
  all('.letter').forEach((e, n) => {
    const b = (e as unknown as SVGGElement).getBBox(), x = b.x + b.width / 2, y = b.y + b.height * .8, turn = (dy: number, sx: number, sy: number, r: number) => `translate(${x}px,${y + dy}px) rotate(${r}deg) scale(${sx},${sy}) translate(${-x}px,${-y}px)`;
    act(e, [{ transform: turn(-330, 1.5, 1.5, n % 2 ? 24 : -24), opacity: 1, easing: FALL }, { transform: turn(0, 1, 1, 0), offset: .5 }, { transform: turn(0, 1.14, .8, 0), offset: .64 }, { transform: turn(-7, .97, 1.05, 0), offset: .82 }, { transform: turn(0, 1, 1, 0), opacity: 1 }], 560, { delay: WORD + n * 130 });
  });

  // 自分が左から二度跳ねて入ってくる
  act(all('.hero')[0], [{ transform: at(-130, 0), opacity: 0, offset: 0, easing: 'ease-out' }, { opacity: 1, offset: .1 }, { transform: at(-98, -44, ' rotate(-6deg)'), offset: .25, easing: 'ease-in' }, { transform: at(-65, 0, ' scale(1.08,.9)'), offset: .5, easing: 'ease-out' }, { transform: at(-32, -36, ' rotate(5deg)'), offset: .7, easing: 'ease-in' }, { transform: at(0, 0, ' scale(1.12,.86)'), offset: .9 }, { transform: 'none', offset: 1 }], 820, { delay: WORD });

  // 音
  const ring = (name: Parameters<typeof cue>[0], ms: number, v = 0) => cue(name, HOLD + ms, v);
  ring('stone', 60); ring('pop', 380); ring('beam', 520);
  const rows = [...new Set(pieces.filter(p => p.kind === 'board').map(p => p.row))];
  for (const r of rows) { ring('slide', 540 + r * 120); for (let n = 0; n < 3; n++) ring('clink', 950 + r * 120 + n * 55, r * 3 + n); }
  ring('circle', 1000); ring('whistle', LAND - 460); ring('kettle', LAND); ring('fire', LAND + 100);
  for (let n = 0; n < 3; n++) ring('gem', LAND + 300 + n * 120, n * 9 + n + 2);
  all('.letter').forEach((_, n) => ring('beam', WORD + n * 130 + 280));
  ring('ready', READY + 60);

  act(start, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 360, { delay: READY });
  if (picker) act(picker, { opacity: [0, 1] }, 300, { delay: READY });
  await wait(HOLD + READY + 380);
  for (const e of hazy) e.style.animation = '';
  if (!live()) return;
  stopShow();
  for (const e of [...els, night]) e.remove();
  room.style.opacity = pan.style.transformOrigin = '';
  start.disabled = false;
  start.focus({ preventScroll: true });
}
