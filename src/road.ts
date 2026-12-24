// 地図の状態と、道の座標
import { Signal } from '@kt3k/cell';
import { DEBUG } from './debug.ts';
import { $ } from './dom.ts';
import * as World from './world.ts';

// now は「次に挑む問題」として見せる番号。同じ番号でも、新しく渡せば描き直される
export const road = new Signal<{ now: number } | null>(null);

// 幅 W の地図で、n 番の円が置かれる位置と、そこへ至る道。今いる世界の先を、さらに2つ分見せる
export function shape(W: number, now: number) {
  const TEN = World.PATH.length, GAP = World.HEIGHT / TEN, places = Math.max(Math.ceil(now / TEN) + 2, DEBUG ? World.names.length + 1 : 0), last = places * TEN;
  const tall = last * GAP;
  const x = (n: number) => W * World.PATH[(n - 1) % TEN], y = (n: number) => tall - GAP / 2 - (n - 1) * GAP;
  const curve = (n: number) => `C${x(n - 1)} ${y(n - 1) - GAP / 2} ${x(n)} ${y(n) + GAP / 2} ${x(n)} ${y(n)}`;
  const path = (to: number) => `M${x(1)} ${y(1)}` + Array.from({ length: to - 1 }, (_, k) => curve(k + 2)).join('');
  const step = (n: number) => `M${x(n - 1)} ${y(n - 1)}${curve(n)}`;
  const between = (a: number, b: number) => `M${x(a)} ${y(a)}` + Array.from({ length: b - a }, (_, k) => curve(a + k + 1)).join('');
  return { places, last, tall, x, y, path, step, between };
}
export const node = (n: number) => $('road').querySelector<HTMLButtonElement>(`[data-n="${n}"]`);
// 円を画面の下寄りに置き、これから進む先が広く見えるようにする
export const look = (e: Element, behavior: ScrollBehavior = 'auto') => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * .62, behavior });
