// 絵地図を描く筆。中世の写本や木版画に寄せて、揺れたインクの線、かけ網、くすんだ顔料で描く
export type P = [x: number, y: number];

export const INK = '#291a20';
export const C = {
  paper: '#dcc592', cream: '#ffe5b2', stone: '#b8a988', stoneDark: '#8c7d62', wood: '#7b5533', woodDark: '#543720',
  red: '#b03e2a', redDark: '#74291d', blue: '#316682', blueDark: '#26405a', green: '#51774b', greenDark: '#294f41',
  olive: '#8b8a4b', ochre: '#bf8f3d', gold: '#efb23b', goldLight: '#ffdf87', flesh: '#dcb48a', bone: '#e6d7b0',
};

// 毎回同じ絵になるように、乱数は世界ごとに種から始める
let seed = 1;
export const reseed = (n: number) => { seed = n; };
export const rnd = (a = 0, b = 1) => {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return a + (b - a) * (((t ^ t >>> 14) >>> 0) / 4294967296);
};
export const pick = <T>(list: T[]): T => list[Math.floor(rnd() * list.length)];
export const range = <T>(n: number, f: (k: number) => T): T[] => Array.from({ length: n }, (_, k) => f(k));
const q = (v: number) => +v.toFixed(1);

// ---- 線の形 ----
// 角ばった線
export const seg = (pts: P[], close = true, wob = .5) =>
  pts.map(([x, y], k) => `${k ? 'L' : 'M'}${q(x + rnd(-wob, wob))} ${q(y + rnd(-wob, wob))}`).join('') + (close ? 'Z' : '');
// なめらかな線（点の中点を通る）
export function curve(pts: P[], close = false, wob = .4): string {
  const p = pts.map(([x, y]): P => [x + rnd(-wob, wob), y + rnd(-wob, wob)]);
  const mid = (a: P, b: P) => `${q((a[0] + b[0]) / 2)} ${q((a[1] + b[1]) / 2)}`;
  if (close) return `M${mid(p[p.length - 1], p[0])}` + p.map((a, k) => `Q${q(a[0])} ${q(a[1])} ${mid(a, p[(k + 1) % p.length])}`).join('') + 'Z';
  return `M${q(p[0][0])} ${q(p[0][1])}` + p.slice(1, -1).map((a, k) => `Q${q(a[0])} ${q(a[1])} ${k === p.length - 3 ? `${q(p[k + 2][0])} ${q(p[k + 2][1])}` : mid(a, p[k + 2])}`).join('') + (p.length === 2 ? `L${q(p[1][0])} ${q(p[1][1])}` : '');
}
export const oval = (x: number, y: number, a: number, b = a) => `M${q(x - a)} ${q(y)}a${q(a)} ${q(b)} 0 1 1 ${q(2 * a)} 0a${q(a)} ${q(b)} 0 1 1 ${q(-2 * a)} 0Z`;
// 葉むらや雲の、もくもくした輪郭
export function puff(x: number, y: number, a: number, b: number, n: number): string {
  const p = range(n, (k): P => { const t = k / n * Math.PI * 2 + rnd(-.12, .12), g = rnd(.9, 1.07); return [x + Math.cos(t) * a * g, y + Math.sin(t) * b * g]; });
  return `M${q(p[0][0])} ${q(p[0][1])}` + p.map((a, k) => { const c = p[(k + 1) % n], r = Math.hypot(c[0] - a[0], c[1] - a[1]) * .58; return `A${q(r)} ${q(r)} 0 0 1 ${q(c[0])} ${q(c[1])}`; }).join('') + 'Z';
}
// 太さの変わる管。首、尾、足、触手に使う
export function spine(pts: P[], n = 26): { p: P; t: P; u: number }[] {
  const at = (u: number): P => {
    const k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k;
    const [a, b, c, d] = [pts[k - 1] ?? pts[k], pts[k], pts[k + 1], pts[k + 2] ?? pts[k + 1]];
    const g = (i: 0 | 1) => .5 * (2 * b[i] + (c[i] - a[i]) * f + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * f * f + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * f * f * f);
    return [g(0), g(1)];
  };
  return range(n + 1, k => {
    const u = k / n, p = at(u), a = at(Math.max(0, u - .01)), b = at(Math.min(1, u + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { p, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P, u };
  });
}
export const side = (s: { p: P; t: P }, d: number): P => [s.p[0] + s.t[1] * d, s.p[1] - s.t[0] * d];
const widthAt = (w: number[], u: number) => { const k = Math.min(w.length - 2, Math.floor(u * (w.length - 1))); return w[k] + (w[k + 1] - w[k]) * (u * (w.length - 1) - k); };
export function tube(pts: P[], w: number[], n = 26): string {
  const s = spine(pts, n);
  return seg([...s.map(a => side(a, widthAt(w, a.u))), ...s.reverse().map(a => side(a, -widthAt(w, a.u)))], true, .12);
}
// 背びれや、たてがみ
export const spikes = (pts: P[], w: number[], n: number, len: number, from = 0, to = 1) => spine(pts, n * 2).filter(a => a.u >= from && a.u <= to)
  .map((a, k, all) => {
    const o = widthAt(w, a.u), at = (d: number) => side(a, d).map(q).join(' ');
    if (!(k % 2)) return `M${at(o - 1)}`;
    const next = all[k + 1] ?? a, prev = all[k - 1];
    return `L${at(o + len * (.55 + .45 * Math.sin(k / all.length * Math.PI)))}L${side(next, widthAt(w, next.u) - 1).map(q).join(' ')}L${side(prev, widthAt(w, prev.u) - 1).map(q).join(' ')}Z`;
  }).join('');

// ---- 塗り ----
export const path = (d: string, f: string, w = 1, x = '') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" ${x}/>`;
export const flat = (d: string, f: string, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
// 灯りや炎のまわりの明るみ
export const glow = (r: number, o = 1, x = 0, y = 0) => flat(oval(x, y, r), 'url(#glow)', o);
export const ink = (d: string, w = 1, c = INK, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export type Tex = 'hatch' | 'cross' | 'tile' | 'brick' | 'plank' | 'thatch' | 'scale' | 'grain';
export const tex = (d: string, t: Tex, o = 1) => `<path d="${d}" fill="url(#ink-${t})"${o < 1 ? ` opacity="${o}"` : ''}/>`;
export const solid = (d: string, f: string, t: Tex, o = .7, w = 1) => path(d, f, w) + tex(d, t, o);
// 重なる部品を、1つの輪郭にまとめて塗る
export const fuse = (parts: string[], f: string, w = 2.2, t?: Tex) => {
  const all = parts.map(d => `<path d="${d}"/>`).join('');
  return `<g fill="${f}" stroke="${INK}" stroke-width="${w}">${all}</g><g fill="${f}">${all}</g>` + (t ? `<g fill="url(#ink-${t})" opacity=".55">${all}</g>` : '');
};
export const put = (x: number, y: number, s: number, art: string, flip = false, turn = 0) =>
  `<g transform="translate(${q(x)} ${q(y)})${turn ? ` rotate(${turn})` : ''} scale(${flip ? -s : s} ${s})">${art}</g>`;
// 奥から手前へ重ねる
export const stack = (items: [x: number, y: number, s: number, art: string, flip?: boolean][]) =>
  items.sort((a, b) => a[1] - b[1]).map(([x, y, s, art, f]) => put(x, y, s, art, f)).join('');

// 金箔と薄塗り。画面をまたぐ部品は、同じ定義を参照する
export const wash = (id: string, colors: string[], axis = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${axis}>${colors.map((c, k) => `<stop offset="${k / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const flare = (x: number, y: number, r: number, c = '#fff3ba') =>
  put(x, y, r, flat('M0-1.4Q.08-.08 1 0 .08.08 0 1.4Q-.08.08-1 0-.08-.08 0-1.4Z', c));
const pigments = [
  wash('leaf-gold', ['#fff4bf', '#ffce66', '#ac6127', '#f9c658', '#fff0a4'], 'x1=".1" x2=".8" y2="1"'),
  wash('chiaroscuro', ['#fff3b94d', '#ffdda000', '#26112d66'], 'x2=".65" y2="1"'),
  wash('silk', ['#ff8150', '#e44029', '#9a1830']),
  wash('feather', ['#fff6ad', '#ffb631', '#ff5721', '#ab2037']),
  wash('glass', ['#edffee', '#59fee4', '#0d968d', '#164877']),
  '<radialGradient id="plate-shade" r=".7"><stop offset=".46" stop-color="#0e061d" stop-opacity="0"/><stop offset="1" stop-color="#0e061d" stop-opacity=".65"/></radialGradient>',
  '<radialGradient id="iron" cx=".34" cy=".25" r=".82"><stop stop-color="#56688a"/><stop offset=".44" stop-color="#303553"/><stop offset=".76" stop-color="#151127"/><stop offset=".89" stop-color="#522639"/><stop offset="1" stop-color="#de6026"/></radialGradient>',
  '<radialGradient id="workshop-shade" gradientUnits="userSpaceOnUse" cx="195" cy="310" r="470"><stop offset=".34" stop-color="#0a0418" stop-opacity="0"/><stop offset=".8" stop-color="#09041a" stop-opacity=".32"/><stop offset="1" stop-color="#09041a" stop-opacity=".77"/></radialGradient>',
  wash('town-dusk', ['#43154480', '#55203b24', '#cb684400']),
  wash('midnight', ['#314561', '#191a32', '#0d1124']),
].join('');

// 面に敷くインクの柄。地図に1度だけ置く
const rows = (n: number, f: (k: number) => string) => range(n, f).join('');
export const DEFS = (() => {
  reseed(5);
  const pat = (id: Tex, w: number, h: number, d: string, sw = .7, x = '') => `<pattern id="ink-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${x}><path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/></pattern>`;
  const fade = (id: string, c: string) => `<linearGradient id="rock-${id}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  return `<svg width="0" height="0"><defs>${pigments}${[
    '<radialGradient id="glow"><stop stop-color="#ffe9a8" stop-opacity=".85"/><stop offset=".45" stop-color="#f3b94e" stop-opacity=".4"/><stop offset="1" stop-color="#f3b94e" stop-opacity="0"/></radialGradient>',
    fade('near', '#c5a192'), fade('mid', '#aa8490'), fade('far', '#827698'),
    pat('hatch', 24, 24, rows(8, k => `M${k * 3} ${q(rnd(0, 3))}V${q(rnd(9, 13))}M${k * 3 + .4} ${q(rnd(13, 15))}V${q(rnd(20, 24))}`), .6, 'patternTransform="rotate(38)"'),
    pat('cross', 20, 20, rows(7, k => `M${q(k * 2.9)} 0V${q(rnd(15, 20))}M${q(rnd(0, 4))} ${q(k * 2.9)}H20`), .55, 'patternTransform="rotate(38)"'),
    pat('tile', 12, 9, 'M0 .4H12M0 4.9H12M0 .4q.4 4 3 4.3 2.6-.3 3-4.3q.4 4 3 4.3 2.6-.3 3-4.3M-3 4.9q.4 4 3 4.1 2.6-.1 3-4.1q.4 4 3 4.1 2.6-.1 3-4.1q.4 4 3 4.1 2.6-.1 3-4.1', .5),
    pat('brick', 18, 12, 'M0 .3H18M0 4.2H17M1 8.1H18M3 .3V4.2M11.5 .3V4M7 4.2V8M15.4 4.2V8M2.4 8.1V12M10 8.1V12', .5),
    pat('plank', 30, 16, 'M0 .4Q15 1.4 30 .4M0 4.4Q12 3.6 30 4.4M0 8.4Q18 9.4 30 8.4M0 12.4Q14 11.6 30 12.4M8 .6V4M22 4.6V8M12 8.8V12M26 12.4V16', .5),
    pat('thatch', 12, 14, rows(9, k => `M${q(k * 1.4)} ${q(rnd(0, 4))}l${q(rnd(-1, 1))} ${q(rnd(5, 9))}`), .5),
    pat('scale', 7, 6, 'M0 0q3.5 5 7 0M-3.5 3q3.5 5 7 0q3.5 5 7 0', .55),
    pat('grain', 60, 60, rows(34, () => `M${q(rnd(0, 60))} ${q(rnd(0, 60))}l${q(rnd(.2, 2))} ${q(rnd(-.4, .4))}`), .5),
  ].join('')}</defs></svg>`;
})();
