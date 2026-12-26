// 錬成陣と盤面。元素を動かして合成する
import type { Context } from '@kt3k/cell';
import { COLOR, ROCK, label, sprite } from '../elements.ts';
import { game, hinted, lost, merge, refuse as explain, values } from '../game.ts';
import { say } from '../i18n.ts';
import * as L from '../logic.ts';
import { showing } from '../act.ts';
import { play } from '../sound.ts';

// 外周の輪。done の弧が、クリアまでの進み具合だけ光る
const A = 8, H = A * Math.sqrt(3);                        // 陣の中を埋める六芒星の網目
// 目盛りを12区画に分け、四方に方位針を置く。登場演出は外周の刻みを順に点灯する
const ticks = Array.from({ length: 48 }, (_, i) => {
  const major = i % 4 === 0, cardinal = i % 12 === 0;
  const d = cardinal ? 'M0-99L3.1-94 0-83-3.1-94Z' : major ? 'M0-98L2.2-94 0-90-2.2-94Z' : 'M0-96.5V-93';
  return `<g transform="rotate(${i * 7.5})" stroke-width=".7">
    <path d="${d}" fill="${major ? 'url(#leaf-gold)' : 'none'}"/>
    ${major ? '<circle cy="-94" r="1.2" fill="#501e33" stroke="none"/><path d="M-7-89Q-3-89 0-84Q3-89 7-89" fill="none"/>' : ''}
  </g>`;
}).join('');
const RING = `<defs>
  <pattern id="stars" width="${2 * A}" height="${2 * H}" patternUnits="userSpaceOnUse" patternTransform="translate(${-1.5 * A} ${-H / 2})">
    <path d="M0 0H${2 * A}M0 ${H}H${2 * A}M0 ${2 * H}H${2 * A}M0 0L${2 * A} ${2 * H}M${A} 0L${-A} ${2 * H}M${3 * A} 0L${A} ${2 * H}" stroke-width=".55" opacity=".22"/>
  </pattern>
</defs>
<g>
  <circle r="94.5" stroke="#181223" stroke-width="7"/>
  <circle r="89" fill="url(#stars)" stroke-width=".5"/>
  <path d="M0-83L72 41.5H-72ZM0 83L72-41.5H-72Z" opacity=".32" stroke-width=".65"/>
  <circle r="70" stroke-dasharray="1 3" opacity=".6"/>
  <circle r="42" stroke-width=".6" opacity=".55"/>
</g>
<circle r="91" stroke="url(#leaf-gold)"/><circle r="98" stroke="url(#leaf-gold)" stroke-width="1.6"/>
${ticks}<circle id="done" r="98" pathLength="100" stroke-dasharray="101 100" transform="rotate(-90)"/>`;

const ARROWS: Record<string, [number, number] | undefined> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const tileAt = (e: Event) => (e.target as Element).closest<HTMLElement>('.tile:not(.gone)');

export function Circle({ el, on, onUnmount, query, subscribe }: Context) {
  const ring = query('#ring')!, board = query('#board')!;
  ring.innerHTML = RING;
  const done = query('#done')!;
  const els = new Map<number, HTMLButtonElement>();
  let w = 0, h = 0, size = 0, run = 0, sel = -1;
  const pos = (i: number) => `translate(${i % w * size}px,${Math.floor(i / w) * size}px)`;

  function layout() {
    const side = Math.min(el.parentElement!.clientWidth, Math.max(270, innerHeight - 280));   // 操作ボタンまで1画面に収める
    size = Math.floor(side * (Math.max(w, h) > 2 ? .3 : .34));
    el.style.cssText = `width:${side}px;height:${side}px`;
    board.style.cssText = `width:${w * size}px;height:${h * size}px;--s:${size}px`;
    board.querySelectorAll('.well,.way,.rock').forEach(e => e.remove());
    const { cells } = game.get()!.stage;
    // 隣り合う円をつなぐ線。合成と落下はこの線の上で起きる
    const way = (i: number, j: number, turn: number) => `<div class="way" data-w="${i}-${j}" style="width:${size * .2}px;transform:translate(${(i % w + (turn ? .5 : .9)) * size}px,${(Math.floor(i / w) + (turn ? .9 : .5)) * size}px) rotate(${turn}deg)"></div>`;
    const open = (i: number, j: number) => cells[i] !== L.ROCK && cells[j] !== L.ROCK;   // 岩へは、線がつながらない
    const rock = (i: number) => `<div class="rock" role="img" aria-label="${say('tip5')}" style="transform:${pos(i)}">${ROCK}</div>`;
    board.insertAdjacentHTML('afterbegin', cells.map((v, i) =>
      `<div class="well" style="transform:${pos(i)}"></div>` + (v === L.ROCK ? rock(i) : '') + (i % w < w - 1 && open(i, i + 1) ? way(i, i + 1, 0) : '') + (i + w < cells.length && open(i, i + w) ? way(i, i + w, 90) : '')).join(''));
    draw();
  }

  const name = (e: HTMLElement, v: number) => e.setAttribute('aria-label', label(v) + (L.tied(v) ? ' ' + say('tied') : ''));
  // 隣の合成で蔦がちぎれ、下から元素が出てくる
  function untie(e: HTMLElement, v: number) {
    const old = e.querySelector('.vine')!;
    e.dataset.v = v + '';
    name(e, v);
    old.classList.add('torn');
    setTimeout(() => { if (e.isConnected) e.innerHTML = sprite(v); }, 480);
    play('untie');
  }

  function light(i: number, j: number, v: number, delay = 0) {
    const e = board.querySelector<HTMLElement>(`[data-w="${Math.min(i, j)}-${Math.max(i, j)}"]`)!;
    e.classList.remove('lit'); e.offsetWidth;
    e.style.setProperty('--c', COLOR[L.fam(v)]); e.style.setProperty('--d', delay + 's');
    e.classList.add('lit');
  }

  function draw() {
    const live = new Set<number>();
    let fell = false;
    game.get()!.board.forEach((p, i) => {
      if (!p || p.v === L.ROCK) return;
      live.add(p.id);
      let e = els.get(p.id);
      if (!e) {
        e = document.createElement('button');
        e.className = 'tile' + (p.born === undefined ? '' : ' born');
        e.innerHTML = sprite(p.v);
        e.dataset.v = p.v + '';
        name(e, p.v);
        e.style.transform = pos(p.born ?? i);
        board.append(e); els.set(p.id, e);
        e.offsetWidth;                                       // 合成地点に置いてから落とす
      }
      if (+e.dataset.v! !== p.v) untie(e, p.v);
      // 合成が済んでから、光る線を伝って落ちる
      const from = +(e.dataset.i ?? p.born ?? i);
      e.style.transitionDelay = from === i ? '' : '.24s';
      fell ||= from !== i;
      for (let k = from; k < i; k += w) light(k, k + w, p.v, .2);
      e.dataset.i = String(i);
      e.style.transform = pos(i);
      e.classList.toggle('sel', i === sel);
      e.classList.remove('hint');
    });
    for (const [id, e] of els) if (!live.has(id)) {
      els.delete(id); e.classList.add('gone'); e.disabled = true; setTimeout(() => e.remove(), 300);
    }
    if (fell) play('fall');
  }

  function refuse(i: number, why: Parameters<typeof explain>[0]) {
    const e = els.get(game.get()!.board[i]!.id)!;
    e.classList.remove('no'); e.offsetWidth; e.classList.add('no');
    play('no');
    explain(why);
  }

  function tryMerge(i: number, j: number) {
    const { board: ps, won } = game.get()!, a = ps[i]!, b = ps[j];
    if (won || showing.get()) return;
    sel = -1;
    if (j < 0 || !b || !L.adjacent(i, j, w)) { draw(); return refuse(i, 'noPair'); }
    if (b.v === L.ROCK) { draw(); return refuse(i, 'tip5'); }
    if (L.tied(a.v) || L.tied(b.v)) { draw(); return refuse(L.tied(a.v) ? i : j, 'tip6'); }
    const r = L.merge(a.v, b.v);
    if (r < 0) { draw(); return refuse(i, 'over'); }
    const e = els.get(a.id)!;
    e.style.zIndex = '3'; e.style.transitionDelay = '0s,.14s'; e.style.transform = pos(j);
    light(i, j, a.v);
    play(r ? 'fuse' : 'vanish', r);
    const burst = document.createElement('div');
    burst.className = 'burst'; burst.style.transform = pos(j);
    burst.style.setProperty('--c', r ? COLOR[L.fam(r)] : '#e9e2ff');
    board.append(burst); setTimeout(() => burst.remove(), 700);
    merge(i, j);                                             // 盤面が変わり、下の subscribe から描き直される
  }

  // スワイプ、タップ2回、矢印キーのどれでも操作できる
  let drag: { i: number; x: number; y: number; id: number } | null = null, swiped = false;
  const dir = (i: number, dx: number, dy: number) => {
    const x = i % w + dx, y = Math.floor(i / w) + dy;
    return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x;
  };
  on('pointerdown', e => {
    const t = tileAt(e);
    swiped = false;
    drag = t && { i: +t.dataset.i!, x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  const follow = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < size * .3) return;
    const { i } = drag; drag = null; swiped = true;
    tryMerge(i, Math.abs(dx) > Math.abs(dy) ? dir(i, Math.sign(dx), 0) : dir(i, 0, Math.sign(dy)));
  };
  const release = () => { drag = null; };
  // 指が部品の外へ出ても追えるように window で受ける
  addEventListener('pointermove', follow);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, release);
  onUnmount(() => {
    removeEventListener('pointermove', follow);
    for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, release);
  });
  on('click', e => {
    const t = tileAt(e);
    if (swiped) { swiped = false; return; }
    if (!t || game.get()!.won) return;
    const i = +t.dataset.i!;
    if (sel < 0 && L.tied(+t.dataset.v!)) return refuse(i, 'tip6');
    if (sel >= 0 && sel !== i && L.adjacent(sel, i, w)) return tryMerge(sel, i);
    sel = sel === i ? -1 : i; draw();
    if (sel < 0) play('drop'); else play('pick', game.get()!.board[i]!.v);
  });
  on('keydown', e => {
    const d = ARROWS[e.key];
    const t = (e.target as Element).closest<HTMLElement>('.tile');
    if (!d || !t) return;
    e.preventDefault();
    const i = +t.dataset.i!, j = dir(i, ...d);
    tryMerge(i, j);
    const active = document.activeElement;
    if (!board.contains(active) || (active as HTMLButtonElement).disabled) (board.querySelector<HTMLElement>(`.born:not(.gone)[data-i="${j}"]`) || board.querySelector<HTMLElement>('.tile:not(.gone)'))?.focus();
  });


  subscribe(game, g => {
    if (!g) return;
    if (g.run !== run) {
      run = g.run; sel = -1;
      w = g.stage.w; h = g.stage.cells.length / w;
      els.clear(); board.innerHTML = '';
      layout();
      scrollTo(0, 0);
    } else draw();
    const all = L.count(g.stage.cells), left = L.count(values(g.board)), end = g.stage.goal ? 1 : 0;
    done.style.strokeDashoffset = String(100 - 100 * (all - left) / (all - end));
    done.style.opacity = left < all ? '1' : '0';
    el.classList.toggle('clear', g.won);
  });
  subscribe(lost, v => { el.classList.toggle('lost', v); });
  subscribe(hinted, move => {
    if (!game.get()) return;
    sel = -1; draw();
    for (const k of move ?? []) els.get(game.get()!.board[k]!.id)!.classList.add('hint');
  });

  const fit = () => { if (game.get() && !showing.get() && el.offsetParent) layout(); };
  subscribe(showing, fit);                                 // 演出中に画面の向きが変わっていたら、終わってから合わせる
  const resize = new ResizeObserver(fit);
  resize.observe(document.querySelector('main')!);
  onUnmount(() => resize.disconnect());
}
