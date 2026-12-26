// 効果音。音の素材は持たず、弦、鐘、木、火、紙の音をその場で合成する。
// 元素の数字は音の高さに、形は音色に対応する。どう並んでも濁らないように、高さは五音音階から取る
import { Signal } from '@kt3k/cell';

// ニ短調の五音音階。1から9の数字に当てる
const STEPS = [0, 3, 5, 7, 10, 12, 15, 17, 19];
const D4 = 293.66, note = (n: number) => D4 * 2 ** (n / 12);
const pitch = (v: number) => note(STEPS[(v - 1) % 9]), shape = (v: number) => Math.floor((v - 1) / 9);

interface Tone { type?: OscillatorType; to?: number; attack?: number; wet?: number }
interface Hiss { type?: BiquadFilterType; to?: number; q?: number; attack?: number; wet?: number }
export interface Desk { c: BaseAudioContext; dry: AudioNode; wet: AudioNode; hiss: AudioBuffer }

// 音の通り道。石造りの部屋の響きを足し、重なって大きくなりすぎた分は抑える
export function desk(c: BaseAudioContext): Desk {
  const master = c.createGain(), squeeze = c.createDynamicsCompressor(), hall = c.createConvolver(), dry = c.createGain(), wet = c.createGain();
  master.gain.value = .8;
  squeeze.threshold.value = -14; squeeze.ratio.value = 6; squeeze.attack.value = .003; squeeze.release.value = .2;
  const fill = (buffer: AudioBuffer, f: (k: number, x: number) => number) => {
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) { const d = buffer.getChannelData(ch); for (let k = 0, x = 0; k < d.length; k++) d[k] = x = f(k / d.length, x); }
    return buffer;
  };
  hall.buffer = fill(c.createBuffer(2, c.sampleRate * 1.5, c.sampleRate), (k, x) => x * .55 + (Math.random() * 2 - 1) * .45 * (1 - k) ** 2 * Math.exp(-5 * k));
  dry.connect(squeeze); wet.connect(hall).connect(squeeze); squeeze.connect(master).connect(c.destination);
  return { c, dry, wet, hiss: fill(c.createBuffer(1, c.sampleRate * 2, c.sampleRate), () => Math.random() * 2 - 1) };
}

// 楽器。at は鳴らし始めるまでの秒数、len は消えるまでの長さ、vol は大きさ
function kit({ c, dry, wet, hiss }: Desk, t0: number, gain = 1) {
  const send = (from: AudioNode, t: number, len: number, vol: number, attack: number, w: number) => {
    const g = c.createGain(), s = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(len, attack + .02));
    s.gain.value = w;
    from.connect(g); g.connect(dry); g.connect(s).connect(wet);
  };
  const tone = (at: number, f: number, len: number, vol: number, { type = 'sine', to, attack = .004, wet: w = .3 }: Tone = {}) => {
    const t = t0 + at, o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    send(o, t, len, vol, attack, w);
    o.start(t); o.stop(t + len + .05);
  };
  // 風、火、紙、砂。ざらついた音を、高さ f から to へ動かす
  const noise = (at: number, f: number, len: number, vol: number, { type = 'bandpass', to, q = .8, attack = .01, wet: w = .3 }: Hiss = {}) => {
    const t = t0 + at, s = c.createBufferSource(), b = c.createBiquadFilter();
    s.buffer = hiss; s.loop = true;
    b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
    if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    send(s.connect(b), t, len, vol, attack, w);
    s.start(t, Math.random()); s.stop(t + len + .05);
  };
  const pluck = (at: number, f: number, vol = .3, len = .7) => {      // リュート
    tone(at, f, len, vol, { type: 'triangle' }); tone(at, f * 2, len * .5, vol * .35, { type: 'triangle' }); tone(at, f * 3.01, len * .25, vol * .2); noise(at, 2600, .03, vol * .4);
  };
  const chime = (at: number, f: number, vol = .2, len = 1.1) => {      // ガラスの鈴
    tone(at, f * 2, len, vol, { wet: .5 }); tone(at, f * 4.01, len * .55, vol * .35, { wet: .5 }); tone(at, f * 10.8, len * .12, vol * .2, { wet: .5 });
  };
  const pipe = (at: number, f: number, vol = .2, len = .6) => {        // 木の笛
    tone(at, f, len, vol, { attack: .03, wet: .5 }); tone(at, f * 3, len * .7, vol * .16, { attack: .03 }); noise(at, f * 3, .12, vol * .25, { attack: .02, q: 3 });
  };
  const bell = (at: number, f: number, vol = .3, len = 2.4) => {       // 塔の鐘。倍音がわずかにずれている
    for (const [r, v, l] of [[.5, .5, 1], [1, 1, .8], [1.19, .45, .6], [1.5, .3, .5], [2, .7, .5], [2.74, .25, .3], [3.76, .16, .2]]) tone(at, f * r, len * l, vol * v * .6, { attack: .006, wet: .6 });
  };
  const thud = (at: number, f: number, vol = .4, len = .22) => {       // 木や石がぶつかる
    // 小さなスピーカーでは低い音が消えるので、上の音も少し混ぜる
    tone(at, f * 1.9, len, vol, { to: f * .7 }); tone(at, f * 4.3, len * .5, vol * .3, { type: 'triangle', to: f * 2.6 }); noise(at, f * 7, len * .35, vol * .5, { type: 'lowpass', to: f * 2 });
  };
  const wood = (at: number, f: number, vol = .2) => { tone(at, f, .07, vol, { type: 'triangle', to: f * .8, attack: .001 }); noise(at, f * 3, .025, vol * .6, { q: 2, attack: .001 }); };
  // 元素の声。丸は弦、二つ目の形は鈴、三つ目は笛
  const voice = (at: number, v: number, vol = .26) => { const f = pitch(v), s = shape(v); if (s === 1) chime(at, f, vol * .7); else if (s === 2) pipe(at, f, vol * .9); else pluck(at, f, vol * 1.1); };
  return { tone, noise, pluck, chime, pipe, bell, thud, wood, voice };
}
type Kit = ReturnType<typeof kit>;
const run = (n: number, f: (k: number) => void) => { for (let k = 0; k < n; k++) f(k); };

export const SOUNDS = {
  // 押したとき、選んだとき
  tap: ({ wood }) => wood(0, 820, .2),
  pick: ({ voice }, v) => voice(0, v, .2),
  drop: ({ wood }) => wood(0, 420, .13),
  no: ({ thud }) => { thud(0, 105, .34, .12); thud(.11, 88, .34, .16); },

  // 合成。元素が滑って重なり、できた元素の高さで鳴る
  fuse: ({ noise, voice, chime }, v) => { noise(0, 500, .16, .1, { to: 1800, attack: .08 }); voice(.14, v, .34); chime(.17, pitch(v) * 2, .07, .7); },
  vanish: ({ noise, chime }) => { noise(0, 500, .16, .1, { to: 1800, attack: .08 }); noise(.14, 3800, .6, .12, { to: 500 }); [19, 15, 12, 7].forEach((n, k) => chime(.14 + k * .07, note(n), .11, .7)); },
  fall: ({ thud }) => thud(.4, 150, .26, .13),

  untie: ({ noise, pluck }) => { run(4, k => noise(.2 + k * .06, 1500 + k % 2 * 900, .06, .2, { q: 1.6, attack: .001 })); pluck(.44, note(12), .14, .5); },   // 蔦がちぎれる

  // 手詰まりと、やり直し
  dim: ({ noise, pluck }) => { noise(0, 1300, .9, .16, { type: 'lowpass', to: 160, attack: .05 }); [3, 0, -5].forEach((n, k) => pluck(.08 + k * .2, note(n - 12), .2, 1)); },   // 陣の火が陰る
  crack: ({ noise, thud, bell }) => { run(5, k => noise(k * .05 + k % 2 * .02, 2400 - k * 300, .07, .3, { q: 1.5, attack: .001 })); thud(0, 70, .5, .4); bell(.22, note(-19), .24, 2); },
  ask: ({ pluck }) => { pluck(0, note(0), .2); pluck(.13, note(-5), .2, .9); },
  relight: ({ noise, pluck }) => { noise(0, 300, .5, .2, { to: 1700, attack: .15 }); [0, 7, 12].forEach((n, k) => pluck(.06 + k * .07, note(n), .2, .5)); },
  helper: ({ pipe }) => { [7, 10, 5].forEach((n, k) => pipe(k * .16, note(n), .15, k === 2 ? .9 : .35)); },
  hint: ({ noise, chime }) => { noise(0, 900, .35, .1, { to: 2600, attack: .1 }); [12, 15, 19].forEach((n, k) => chime(.08 + k * .09, note(n), .13)); },

  // クリア
  gather: ({ noise, tone }) => { noise(0, 300, .85, .16, { to: 3200, attack: .75, q: 1.4 }); tone(0, note(-12), .85, .12, { type: 'triangle', to: note(12), attack: .75 }); },
  clear: ({ pluck, chime, bell }) => {                     // 短調の問いかけが、明るい長三和音で結ばれる
    [0, 5, 7, 12].forEach((n, k) => { pluck(k * .1, note(n), .26); chime(k * .1, note(n), .08); });
    [0, 7, 12, 16, 19].forEach(n => pluck(.46, note(n), .15, 1.6));
    bell(.46, note(-12), .3, 2.8); [24, 28, 31].forEach((n, k) => chime(.62 + k * .11, note(n - 12), .09, 1.2));
  },
  stow: ({ pluck, chime }) => { pluck(0, note(7), .2, .4); chime(.05, note(12), .12, .8); },
  thread: ({ chime }) => run(6, k => chime(k * .1, note(STEPS[k + 2]), .07, .5)),
  rattle: ({ noise, wood }) => run(4, k => { noise(k * .075, 3400, .045, .13, { q: 4, attack: .001 }); wood(k * .075, 1500 - k % 2 * 300, .08); }),
  unlock: ({ tone, noise, chime }) => { noise(0, 2600, .05, .28, { q: 3, attack: .001 }); tone(0, 1250, .1, .13, { type: 'square', to: 900, attack: .001 }); chime(.09, note(12), .16); chime(.18, note(19), .14); },

  // 自分と地図
  step: ({ thud }, v) => thud(0, v % 2 ? 150 : 128, .12, .07),
  hop: ({ tone }) => tone(0, 260, .16, .16, { type: 'triangle', to: 560, attack: .02 }),
  pop: ({ tone, wood }, v) => { const f = 380 + v % 5 * 60; tone(0, f, .1, .16, { to: f * 1.9 }); wood(.01, f * 2, .05); },
  scroll: ({ noise }) => { noise(0, 1100, .95, .22, { to: 2600, attack: .25, q: .6 }); run(7, k => noise(.1 + k * .11, 2300 + k % 3 * 700, .05, .1, { q: 1.5 })); },
  flap: ({ noise, thud }, v) => { noise(0, 900 + v * 90, .12, .13, { to: 2200 }); thud(.06, 170 + v * 14, .1, .08); },
  peg: ({ wood, pluck }, v) => { wood(0, 620, .1); pluck(0, note(STEPS[v % 9]), .09, .35); },

  // 紙の本
  page: ({ noise }) => { noise(0, 1500, .32, .24, { to: 4200, attack: .14, q: .7 }); noise(.27, 2200, .12, .2, { to: 700 }); },
  open: ({ noise, thud, pluck }) => { thud(0, 95, .3, .18); noise(.04, 1300, .4, .18, { to: 3200, attack: .15 }); [0, 7, 14].forEach((n, k) => pluck(.2 + k * .12, note(n), .14, 1.1)); },
  shut: ({ noise, thud }) => { noise(0, 2600, .13, .16, { to: 900 }); thud(.09, 90, .42, .2); },

  // 火の鳥と錬成陣
  gem: ({ voice, chime }, v) => { voice(0, v, .2); chime(.02, pitch(v), .06); },
  wing: ({ noise }) => { noise(0, 260, .95, .3, { to: 1500, attack: .4, q: .7 }); run(4, k => noise(.12 + k * .19, 420, .15, .2, { attack: .06, type: 'lowpass' })); },
  cry: ({ tone }) => { [[0, 12, 19, .22], [.2, 19, 15, .5]].forEach(([at, a, b, len]) => { tone(at, note(a) * 2, len, .1, { type: 'triangle', to: note(b) * 2, attack: .04, wet: .8 }); tone(at, note(a) * 4.02, len, .025, { to: note(b) * 4.02, attack: .04, wet: .8 }); }); },
  merge: ({ chime, bell, noise }) => { noise(0, 5200, .5, .16, { to: 1500 }); [12, 16, 19, 24].forEach((n, k) => chime(k * .03, note(n), .11)); bell(0, note(0), .16, 1.5); },
  circle: ({ tone, chime }) => { [0, 7, 12].forEach((n, k) => tone(k * .06, note(n - 12), .8, .1, { type: 'triangle', attack: .12, wet: .6 })); run(5, k => chime(.05 + k * .06, note(STEPS[k + 3]), .05, .5)); },
  pillar: ({ noise, tone }) => { noise(0, 400, .7, .22, { to: 3600, attack: .3 }); tone(0, note(-12), .7, .12, { type: 'triangle', to: note(7), attack: .3 }); },
  boom: ({ thud, noise, bell }) => { thud(0, 52, .8, .6); noise(0, 1600, .7, .32, { type: 'lowpass', to: 120 }); bell(0, note(-12), .16, 1.8); },
  crest: ({ bell, pluck }) => { bell(0, note(-12), .32, 2.4); [0, 7, 12].forEach((n, k) => pluck(k * .05, note(n), .12, 1)); },
  ring: ({ noise, chime }) => { noise(0, 700, .8, .1, { to: 2400, attack: .4, q: 2 }); run(8, k => chime(k * .085, note(STEPS[k]), .04, .4)); },
  goal: ({ voice, chime, bell }, v) => { if (v) { voice(0, v, .3); chime(.1, pitch(v), .1); } else bell(0, note(0), .2, 1.4); },
  set: ({ voice, wood }, v) => { wood(0, 480, .13); voice(0, v, .13); },
  ready: ({ pluck }) => [7, 12].forEach((n, k) => pluck(k * .09, note(n), .2, .8)),

  // タイトル。工房が組み上がり、大釜が火を噴く
  logo: ({ bell, tone }) => { bell(0, note(-12), .16, 2.2); [-12, -5, 4].forEach(n => tone(0, note(n), 1.8, .06, { type: 'triangle', attack: .5, wet: .7 })); },
  stone: ({ noise, thud }) => { noise(0, 240, .45, .3, { type: 'lowpass', to: 90, attack: .12 }); thud(.36, 80, .34, .2); },
  beam: ({ thud, wood }) => { thud(0, 100, .4, .18); wood(.02, 300, .16); },
  slide: ({ noise, wood }) => { noise(0, 700, .22, .13, { to: 1300, attack: .08 }); wood(.21, 340, .2); },
  clink: ({ tone }, v) => { const f = 1700 + v * 7 % 5 * 230; tone(0, f, .22, .06, { attack: .001, wet: .5 }); tone(0, f * 2.76, .1, .025, { attack: .001 }); },
  whistle: ({ tone }) => tone(0, 900, .45, .06, { to: 240, attack: .1 }),
  kettle: ({ thud, noise, bell }) => { thud(0, 58, .85, .5); noise(0, 900, .35, .3, { type: 'lowpass', to: 140 }); bell(0, note(-17), .3, 1.5); },
  fire: ({ noise }) => { noise(0, 260, 1, .3, { to: 1000, attack: .14, q: .6 }); run(7, k => noise(.15 + k * .1 + k % 3 * .03, 2600 + k % 4 * 500, .025, .16, { attack: .001, q: 2 })); },
  splash: ({ noise, tone, voice }, v) => { noise(0, 1900, .3, .24, { to: 600 }); run(3, k => tone(.05 + k * .07, 300 + k * 120, .09, .12, { to: 700 + k * 160 })); voice(.02, v, .18); },
  rumble: ({ noise, tone }) => { noise(0, 90, 1.1, .7, { type: 'lowpass', to: 420, attack: .95 }); tone(0, 44, 1.1, .3, { type: 'triangle', to: 96, attack: .95 }); run(10, k => tone(.1 + k * .1 - k * k * .002, 260 + k * 45, .09, .05 + k * .008, { to: 520 + k * 60 })); },
  blast: ({ noise, thud, tone }) => { thud(0, 44, 1, 1.1); noise(0, 5200, 1.5, .5, { type: 'lowpass', to: 110 }); noise(.02, 900, .5, .35, { to: 300 }); tone(0, 130, .9, .3, { type: 'triangle', to: 34 }); run(8, k => tone(.25 + k * .09, note(STEPS[8 - k]) * 2, .3, .035, { wet: .8 })); },
  puff: ({ noise }) => noise(0, 1500, 1, .2, { to: 300, attack: .2, q: .6 }),
} satisfies Record<string, (k: Kit, v: number) => void>;
export type Sound = keyof typeof SOUNDS;
// 音ごとの大きさの調整。書き出して測った大きさを、役目に合わせてそろえてある
const GAIN: Partial<Record<Sound, number>> = {
  tap: 4, drop: 4, pick: 1.4, vanish: 1.7, gather: 1.3, thread: 1.8, rattle: 3.2, step: 2, hop: 2.2, pop: 3, scroll: 1.9, flap: 2.2, peg: 2.8, page: 1.9,
  wing: 2.3, cry: 1.5, ring: 2, set: 2, beam: 1.6, slide: 1.8, clink: 3, whistle: 1.6, fire: 3, splash: 1.5, puff: 2.2, stow: 1.4,
};
export const perform = (d: Desk, name: Sound, v = 0, t = d.c.currentTime + .005) => { SOUNDS[name](kit(d, t, GAIN[name]), v); };

// 鳴らすかどうか。端末に覚えておく
const KEY = 'pyro-sound';
export const sounding = new Signal((() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })());
export function toggle() {
  const on = !sounding.get();
  sounding.update(on);
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {}
  if (on) play('stow'); else hush();
}

let c: AudioContext | undefined, d: Desk | undefined, waking: Promise<void> | undefined;
// ブラウザは、画面に一度触れるまで音を出させない。触れた時に起こす。電話などで止められた後も、次に触れれば戻る
function wake() {
  if (!sounding.get() || c?.state === 'running') return;
  try { c ??= new AudioContext(); d ??= desk(c); waking = c.resume().catch(() => {}); } catch {}
}
export function play(name: Sound, v = 0) {
  if (!sounding.get() || document.hidden) return;
  if (!c) wake();
  if (!d) return;
  if (c!.state === 'running') return perform(d, name, v);
  const asked = performance.now();                         // 起きるのを待っている間の音は、間に合えば鳴らす
  waking?.then(() => { if (c!.state === 'running' && performance.now() - asked < 200) perform(d!, name, v); });
}
// いま鳴っている音を、すっと消す。長い音を残したまま場面がとばされたとき用
export function hush() {
  if (!c || !d) return;
  const { dry, wet } = d;
  for (const g of [dry, wet] as GainNode[]) { g.gain.setValueAtTime(1, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .09); }
  setTimeout(() => { dry.disconnect(); wet.disconnect(); }, 200);
  d = desk(c);
}
export function listen() {
  for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) c?.suspend(); else if (c && sounding.get()) waking = c.resume().catch(() => {}); });
  // 自分の音を持たないボタンは、どれも同じ音
  document.addEventListener('click', e => { if ((e.target as Element).closest?.('button:not(.tile,.mute,#helper,#again,#tale button)')) play('tap'); });
}
