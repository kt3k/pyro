import { Signal } from '@kt3k/cell';

// URL に ?debug を付けると、すべての世界と問題が開いた状態で見られる。保存データは読み書きしない
export const DEBUG = typeof location === 'object' && new URLSearchParams(location.search).has('debug');
export const START = DEBUG && new URLSearchParams(location.search).get('at');   // ?debug&at=title で、タイトルから始める
export const summon = new Signal(0);                       // 増やすと、師匠がすぐに現れる
