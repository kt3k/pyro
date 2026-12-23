// 問題の画面。盤面の表示と、合成の操作
import { $ } from './dom.ts';
import { COLOR, NAMES, label, sprite } from './elements.ts';
import * as L from './logic.ts';
import { S, isDone, markDone, save } from './progress.ts';
import { prepare, stageOf } from './stages.ts';

// 外周の輪。done の弧が、クリアまでの進み具合だけ光る
const A = 8, H = A * Math.sqrt(3);                        // 陣の中を埋める六芒星の網目
$('ring').innerHTML = `<defs><pattern id="stars" width="${2 * A}" height="${2 * H}" patternUnits="userSpaceOnUse" patternTransform="translate(${-1.5 * A} ${-H / 2})"><path d="M0 0H${2 * A}M0 ${H}H${2 * A}M0 ${2 * H}H${2 * A}M0 0L${2 * A} ${2 * H}M${A} 0L${-A} ${2 * H}M${3 * A} 0L${A} ${2 * H}" stroke-width=".7" opacity=".42"/></pattern></defs><circle r="91" fill="url(#stars)" stroke="none"/><circle r="91"/><circle r="98"/>${Array.from({ length: 48 }, (_, i) => `<path d="M0 -91V${i % 4 ? -94 : -98}" transform="rotate(${i * 7.5})"/>`).join('')}<circle id="done" r="98" pathLength="100" stroke-dasharray="101 100" transform="rotate(-90)"/>`;

interface Piece { id: number; v: number; born?: number }     // born は合成で生まれた地点
type Board = (Piece | null)[];
export let st: L.Stage, w: number, h: number, size: number;
let uid = 0, now: Board, sel = -1, won = false;
let cleared = (_opens: boolean) => {};
export const onClear = (f: typeof cleared) => { cleared = f; };
const els = new Map<number, HTMLButtonElement>();
const cells = () => now.map(p => p ? p.v : 0);
const pos = (i: number) => `translate(${i % w * size}px,${Math.floor(i / w) * size}px)`;
const say = (t: string) => { $('msg').textContent = t; };

// 1手進めた盤面を作る。生まれた元素は born に合成地点を持つ
function step(ps: Board, i: number, j: number): Board {
  const r = L.merge(ps[i]!.v, ps[j]!.v), t = ps.slice();
  t[i] = null; t[j] = r ? { id: ++uid, v: r, born: j } : null;
  return L.fallMap(t.map(p => p ? p.v : 0), w).map(k => k < 0 ? null : t[k]);
}

export function load(keep = false) {
  sel = -1;
  st = stageOf(S.n);
  w = st.w; h = st.cells.length / w;
  const start = (): Board => st.cells.map(v => v ? { id: ++uid, v } : null);
  now = start();
  if (!keep) S.moves = [];
  for (const [i, j] of S.moves) {
    if (!L.play(cells(), i, j, w)) { S.moves = []; now = start(); break; }
    now = step(now, i, j);
  }
  els.clear(); $('board').innerHTML = '';
  $('goal').innerHTML = st.goal
    ? `${sprite(st.goal)}<div>お題<b>${label(st.goal)}を1つだけ残す</b>${NAMES[st.goal - 1]}</div>`
    : '<div>お題<b>全部消す</b>盤面に何も残さない</div>';
  layout(); say(st.tip || ''); update();
  scrollTo(0, 0);
}

export function layout() {
  const side = Math.min($('circle').parentElement!.clientWidth, Math.max(270, innerHeight - 280));   // 操作ボタンまで1画面に収める
  size = Math.floor(side * (Math.max(w, h) > 2 ? .3 : .34));
  $('circle').style.cssText = `width:${side}px;height:${side}px`;
  const b = $('board');
  b.style.cssText = `width:${w * size}px;height:${h * size}px;--s:${size}px`;
  b.querySelectorAll('.well,.way').forEach(e => e.remove());
  // 隣り合う円をつなぐ線。合成と落下はこの線の上で起きる
  const way = (i: number, j: number, turn: number) => `<div class="way" data-w="${i}-${j}" style="width:${size * .2}px;transform:translate(${(i % w + (turn ? .5 : .9)) * size}px,${(Math.floor(i / w) + (turn ? .9 : .5)) * size}px) rotate(${turn}deg)"></div>`;
  b.insertAdjacentHTML('afterbegin', st.cells.map((_, i) =>
    `<div class="well" style="transform:${pos(i)}"></div>` + (i % w < w - 1 ? way(i, i + 1, 0) : '') + (i + w < st.cells.length ? way(i, i + w, 90) : '')).join(''));
  draw();
}

function light(i: number, j: number, v: number, delay = 0) {
  const e = $('board').querySelector<HTMLElement>(`[data-w="${Math.min(i, j)}-${Math.max(i, j)}"]`)!;
  e.classList.remove('lit'); e.offsetWidth;
  e.style.setProperty('--c', COLOR[L.fam(v)]); e.style.setProperty('--d', delay + 's');
  e.classList.add('lit');
}

function draw() {
  const live = new Set<number>();
  now.forEach((p, i) => {
    if (!p) return;
    live.add(p.id);
    let e = els.get(p.id);
    if (!e) {
      e = document.createElement('button');
      e.className = 'tile' + (p.born === undefined ? '' : ' born');
      e.innerHTML = sprite(p.v);
      e.setAttribute('aria-label', `${label(p.v)} ${NAMES[p.v - 1]}`);
      e.style.transform = pos(p.born ?? i);
      $('board').append(e); els.set(p.id, e);
      e.offsetWidth;                                       // 合成地点に置いてから落とす
    }
    // 合成が済んでから、光る線を伝って落ちる
    const from = +(e.dataset.i ?? p.born ?? i);
    e.style.transitionDelay = from === i ? '' : '.24s';
    for (let k = from; k < i; k += w) light(k, k + w, p.v, .2);
    e.dataset.i = String(i);
    e.style.transform = pos(i);
    e.classList.toggle('sel', i === sel);
    e.classList.remove('hint');
  });
  for (const [id, e] of els) if (!live.has(id)) {
    els.delete(id); e.classList.add('gone'); e.disabled = true; setTimeout(() => e.remove(), 300);
  }
}

function update() {
  won = L.isClear(cells(), st.goal);
  if (won) { markDone(S.n); prepare(S.n + 1); }
  save();
  const all = st.cells.filter(Boolean).length, left = cells().filter(Boolean).length, end = st.goal ? 1 : 0;
  $('done').style.strokeDashoffset = String(100 - 100 * (all - left) / (all - end));
  $('done').style.opacity = left < all ? '1' : '0';
  $('circle').classList.toggle('clear', won);
  $('no').textContent = `第${S.n}問` + (isDone(S.n) ? ' ✓' : '');
  const stuck = !won && !L.moves(cells(), w).length;
  $<HTMLButtonElement>('reset').disabled = !S.moves.length;
  $('reset').classList.toggle('stuck', stuck);
  $('tools').classList.toggle('off', won);
  if (won) say(`クリア！ ${S.moves.length}手で完成。`);
  else if (stuck) say('もう合成できる組がない。最初からやり直そう。');
}

function refuse(i: number, text: string) {
  const e = els.get(now[i]!.id)!;
  e.classList.remove('no'); e.offsetWidth; e.classList.add('no');
  say(text);
}

function tryMerge(i: number, j: number) {
  if (won) return;
  const ps = now, a = ps[i]!, b = ps[j];
  sel = -1;
  const opens = !isDone(S.n) && !isDone(S.n + 1);          // 今クリアすると次が開くか
  if (j < 0 || !b || !L.adjacent(i, j, w)) { draw(); return refuse(i, 'そこには合成できる元素がない。'); }
  const r = L.merge(a.v, b.v);
  if (r < 0) { draw(); return refuse(i, '足すと10以上になるので合成できない。'); }
  const e = els.get(a.id)!;
  e.style.zIndex = '3'; e.style.transitionDelay = '0s,.14s'; e.style.transform = pos(j);
  light(i, j, a.v);
  const burst = document.createElement('div');
  burst.className = 'burst'; burst.style.transform = pos(j);
  burst.style.setProperty('--c', r ? COLOR[L.fam(r)] : '#e9e2ff');
  board.append(burst); setTimeout(() => burst.remove(), 700);
  now = step(ps, i, j); S.moves.push([i, j]);

  say(r ? `${NAMES[r - 1]}ができた。` : '対消滅した。');
  draw(); update();
  if (won) cleared(opens);
}

// スワイプ、タップ2回、矢印キーのどれでも操作できる
let drag: { i: number; x: number; y: number; id: number } | null = null, swiped = false;
const dir = (i: number, dx: number, dy: number) => {
  const x = i % w + dx, y = Math.floor(i / w) + dy;
  return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x;
};
const board = $('board');
const tileAt = (e: Event) => (e.target as Element).closest<HTMLElement>('.tile:not(.gone)');
board.addEventListener('pointerdown', e => {
  const t = tileAt(e);
  swiped = false;
  drag = t && { i: +t.dataset.i!, x: e.clientX, y: e.clientY, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) < size * .3) return;
  const { i } = drag; drag = null; swiped = true;
  tryMerge(i, Math.abs(dx) > Math.abs(dy) ? dir(i, Math.sign(dx), 0) : dir(i, 0, Math.sign(dy)));
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; });
board.addEventListener('click', e => {
  const t = tileAt(e);
  if (swiped) { swiped = false; return; }
  if (!t || won) return;
  const i = +t.dataset.i!;
  if (sel >= 0 && sel !== i && L.adjacent(sel, i, w)) return tryMerge(sel, i);
  sel = sel === i ? -1 : i; draw();
});
const ARROWS: Record<string, [number, number] | undefined> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
board.addEventListener('keydown', e => {
  const d = ARROWS[e.key];
  const t = (e.target as Element).closest<HTMLElement>('.tile');
  if (!d || !t) return;
  e.preventDefault();
  const i = +t.dataset.i!, j = dir(i, ...d);
  tryMerge(i, j);
  const on = document.activeElement;
  if (!board.contains(on) || (on as HTMLButtonElement).disabled) (board.querySelector<HTMLElement>(`.born:not(.gone)[data-i="${j}"]`) || board.querySelector<HTMLElement>('.tile:not(.gone)'))?.focus();
});

$('reset').onclick = () => load();
$('hint').onclick = () => {
  const path = L.solve(cells(), w, st.goal);
  sel = -1; draw();
  if (!path) return say('この先にクリアはない。最初からやり直そう。');
  const [i, j] = path[0], ps = now;
  for (const k of [i, j]) els.get(ps[k]!.id)!.classList.add('hint');
  say(`${label(ps[i]!.v)}を${j === i - 1 ? '左' : j === i + 1 ? '右' : j < i ? '上' : '下'}へ。`);
};
