// 開発用の道具箱。?debug を付けて開くと、左端の🛠から、ゲームのいろいろな状態へ一気に飛べる
import { Signal, type Context } from '@kt3k/cell';
import { speed, showing } from '../act.ts';
import { DEBUG, summon } from '../debug.ts';
import { game } from '../game.ts';
import * as L from '../logic.ts';
import { jump, visit } from '../nav.ts';
import { PROLOGUE, read } from '../plot.ts';
import { S } from '../progress.ts';
import { SOUNDS, play, type Sound } from '../sound.ts';
import { stageOf } from '../stages.ts';
import { open, tell } from '../tale.ts';

// 手詰まりに行き着く手順を、でたらめに進めて探す
function deadEnd({ cells, w, goal, caught }: L.Stage): L.Move[] | null {
  for (let k = 0; k < 4000; k++) {
    const way: L.Move[] = [];
    let now = cells;
    for (let ms = L.moves(now, w); ms.length; ms = L.moves(now, w)) { const m = ms[Math.floor(Math.random() * ms.length)]; way.push(m); now = L.play(now, ...m, w)!; }
    if (way.length && !L.isClear(now, goal) && !(caught && L.isClear(now, caught))) return way;
  }
  return null;
}
// 盤面が出て落ち着くのを待ってから、最後の1手を実際に動かす。合成も演出も、遊んでいるときと同じものが出る
function press(n: number, [i, j]: L.Move) {
  const ready = () => {
    const g = game.get(), tile = document.querySelector(`#board .tile:not(.gone)[data-i="${i}"]`);
    if (g?.no !== n || location.hash !== '#play' || showing.get() || !tile) return setTimeout(ready, 100);
    const key = j === i - 1 ? 'ArrowLeft' : j === i + 1 ? 'ArrowRight' : j < i ? 'ArrowUp' : 'ArrowDown';
    setTimeout(() => tile.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), 500);
  };
  setTimeout(ready, 150);
}

const STAGE = { enter: '入場演出から', now: 'すぐ始める', half: '途中から再開', last: 'あと1手', win: 'クリアする', take: '鳥をつかまえる（60）', near: '手詰まりの1手前', dead: '手詰まりにする', map: '地図のこの番号へ' };
const PLACE = { title: 'タイトル（ロゴから）', prologue: '始まりの物語', tale: '物語の全頁', helper: '師匠を呼ぶ（灯も戻す）' };
const RATE = { '.25': '1/4', '1': 'ふつう', '4': '4倍' };
const buttons = (o: Record<string, string>, kind: string) => Object.entries(o).map(([k, t]) => `<button data-${kind}="${k}">${t}</button>`).join('');

export function Lab({ el, on, query, subscribe }: Context) {
  if (!DEBUG) return;
  const shown = new Signal(false), note = (t: string) => { query('#lab-note')!.textContent = t; };
  el.hidden = false;
  el.innerHTML = `<button id="lab-open" aria-label="デバッグ">🛠</button><div id="lab-box" hidden>
<p>問題 <button data-add="-10">−10</button><button data-add="-1">−1</button><input id="lab-no" type="number" min="1" inputmode="numeric" aria-label="問題の番号"><button data-add="1">＋1</button><button data-add="10">＋10</button></p>
<p>${buttons(STAGE, 'stage')}</p><p>${buttons(PLACE, 'place')}</p><p>演出の速さ ${buttons(RATE, 'rate')}</p>
<p>音 <select id="lab-sound" aria-label="音">${Object.keys(SOUNDS).map(k => `<option>${k}</option>`).join('')}</select><button data-sound>鳴らす</button></p><p id="lab-note" role="status">10の倍数と59をクリアすると、物語が進む</p></div>`;
  const no = query<HTMLInputElement>('#lab-no')!, sound = query<HTMLSelectElement>('#lab-sound')!, at = () => Math.max(1, Math.floor(+no.value) || 1);
  subscribe(shown, v => { query('#lab-box')!.hidden = !v; if (v) no.value = S.n + ''; });
  on('click', '#lab-open', () => shown.update(!shown.get()));
  on('click', '[data-add]', e => { no.value = Math.max(1, at() + +(e.target as HTMLElement).dataset.add!) + ''; });
  const ring = () => play(sound.value as Sound, 5);
  on('click', '[data-sound]', ring);
  on('change', '#lab-sound', ring);
  on('click', '[data-rate]', e => {
    const b = e.target as HTMLElement;
    speed(+b.dataset.rate!); note(`演出の速さ：${b.textContent}（次の演出から）`);
  });
  on('click', '[data-stage]', e => {
    const n = at(), what = (e.target as HTMLElement).dataset.stage as keyof typeof STAGE, stage = stageOf(n);
    if (what === 'take' && !stage.caught) return note('鳥をつかまえられるのは、第60問だけ');
    const way = what === 'near' || what === 'dead' ? deadEnd(stage) : L.solve(stage.cells, stage.w, what === 'take' ? stage.caught! : stage.goal)!;
    if (!way) return note(`第${n}問には、手詰まりがない`);
    open.update(null); shown.update(false);
    if (what === 'map') return visit(n);
    const done = { enter: 0, now: 0, half: Math.floor(way.length / 2) }[what as string] ?? way.length - 1;
    jump(n, way.slice(0, done), what === 'enter' || what === 'half');
    if (what === 'win' || what === 'take' || what === 'dead') press(n, way[done]);
  });
  on('click', '[data-place]', e => {
    const what = (e.target as HTMLElement).dataset.place as keyof typeof PLACE;
    if (what === 'title') { location.href = location.pathname + '?debug&at=title'; return; }
    if (what === 'helper') {
      if (location.hash !== '#play' || showing.get() || game.get()?.won || game.get()?.stuck) return note('問題を解いている途中で使う');
      S.used = {}; summon.update(summon.get() + 1);
    } else if (showing.get()) return note('演出が終わってから使う');
    else tell(what === 'tale' ? read(0) : PROLOGUE, { cue: false });
    shown.update(false);
  });
}
