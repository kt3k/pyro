// 演出の土台。動きと待ち時間をまとめて管理し、タップで今の場面をとばせるようにする
import { Signal } from '@kt3k/cell';
import { $ } from './dom.ts';
import { hush, play, type Sound } from './sound.ts';

export const screen = new Signal<'map' | 'play'>('map');
export const showing = new Signal(false);                   // 演出の途中か
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let showId = 0, skipping = false, veilAt = 0, tempo = 1;
// これから始める動きと待ち時間の速さ。場面の時刻の割り振りはそのままに、全体を縮める。演出が替わると1に戻る
export const pace = (rate: number) => { tempo = rate; };
let clock = 1;                                             // 開発用。演出全体の速さ
export const speed = (rate: number) => { clock = rate; };
const cues = new Set<Animation>(), running = new Set<Animation>(), waits = new Set<() => void>();
export const wait = (ms: number) => skipping ? Promise.resolve() : new Promise<void>(done => {
  const end = () => { clearTimeout(t); waits.delete(end); done(); };
  const t = setTimeout(end, (calm ? Math.min(ms, 300) : ms) / (tempo * clock));
  waits.add(end);
});
export function act(e: Element, frames: Keyframe[] | PropertyIndexedKeyframes, duration: number, opt: KeyframeAnimationOptions = {}): Promise<unknown> {
  const a = e.animate(frames, { duration, fill: 'both', easing: 'ease-in-out', ...opt });
  a.playbackRate = tempo * clock;
  running.add(a);
  if (skipping || calm) a.finish();
  return a.finished.catch(() => {});
}
// 拡大して見せる絵を、はじめから k 倍の大きさで描いておく。小さく描いた絵を引き伸ばすと滲むため。
// 場所は変わらない。動かす側は、倍率を k で割って使う
export const large = (e: Element, side: number, k: number, duration: number, opt: KeyframeAnimationOptions = {}, more: Keyframe = {}) => {
  const box = { width: side * k + 'px', height: side * k + 'px', margin: side * (1 - k) / 2 + 'px', ...more };
  return act(e, [box, box], duration, opt);
};
// 効果音の出番。動きと同じ時計で待つので、重い場面でも絵とずれない。とばした場面の音は鳴らさない
export function cue(name: Sound, ms = 0, v = 0) {
  if (skipping || calm && ms) return;
  if (!ms) return play(name, v);
  const a = document.documentElement.animate([], { duration: ms });
  a.playbackRate = tempo * clock;
  cues.add(a);
  a.finished.then(() => { cues.delete(a); play(name, v); }, () => {});
}
const mute = () => { for (const a of cues) a.cancel(); cues.clear(); };
export function skip() {
  if (performance.now() - veilAt < 350) return;            // 最後の一手の勢いで押したぶんは無視
  skipping = true;
  mute(); hush();
  for (const a of running) a.finish();
  for (const end of [...waits]) end();
}
// 画面を覆う黒い幕。濃さは呼んだ側が動かす。演出が終わると外れる
export function dusk(): HTMLElement {
  const night = document.createElement('div');
  night.className = 'night';
  document.body.append(night);
  return night;
}
export function stopShow() {
  showId++; skipping = false; tempo = 1;
  for (const a of running) a.cancel();
  mute();
  running.clear();
  for (const end of [...waits]) end();
  showing.update(false);
  $('iris').hidden = true;
  for (const id of ['fx', 'omen', 'title']) $(id).innerHTML = '';
  $('fx').removeAttribute('style'); $('omen').removeAttribute('style');
  $('map').classList.remove('busy');
  $('road').classList.remove('building');
  for (const e of document.querySelectorAll('.leaf,.night')) e.remove();
}
export const hurried = () => skipping || calm;
// 場面を区切る。とばすのは、その場面の終わりまで
export const scene = () => { skipping = false; veilAt = performance.now(); showing.update(true); };
// 演出を始める。返り値は、まだその演出が続いているかを調べる関数
export function begin() {
  const id = ++showId;
  tempo = 1;
  scene();
  return () => id === showId;
}
