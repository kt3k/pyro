// 師匠。頭巾で顔を隠し、灯を持って、先回りしながらピロを見守っている。正体は docs/story.md
import { figure } from './hero.ts';

const INK = '#120f18', RIM = '#cdb98a';
const line = (d: string, w = 1.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const fill = (d: string, c: string, w = 1.6) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`;
const HOOD = 'M20 58Q16 26 36 14 42 4 56 8 50 12 53 18 66 30 62 58 42 68 20 58Z', ROBE = 'M12 104Q12 70 24 56 42 66 60 56 74 68 76 104Z';
export const hooded = `<svg viewBox="0 0 110 104" aria-hidden="true"><defs><radialGradient id="lamp"><stop stop-color="#ffe9a8" stop-opacity=".9"/><stop offset=".4" stop-color="#f3b94e" stop-opacity=".35"/><stop offset="1" stop-color="#f3b94e" stop-opacity="0"/></radialGradient></defs>
<path d="${ROBE}${HOOD}" fill="${RIM}" stroke="${RIM}" stroke-width="5"/>${fill(ROBE, '#2d4a72')}${line('M20 100Q22 82 28 70M66 100Q66 84 60 72M44 104V74', 1.2)}${fill('M22 57Q42 70 62 57L58 68Q42 76 27 68Z', '#c99a3e')}
${fill(HOOD, '#4a76a8')}${line('M27 52Q24 32 38 22M57 24Q60 34 58 44', 1.1)}${fill('M29 50Q28 28 44 27 58 28 57 50 55 60 43 60 31 60 29 50Z', '#2a2030')}${fill('M32 46Q32 32 44 32 55 32 54 46 52 56 43 56 34 56 32 46Z', '#e8c39c', 1)}
<g class="eyes"><circle cx="39" cy="43" r="2.3" fill="${INK}"/><circle cx="49" cy="43" r="2.3" fill="${INK}"/></g>${line('M35 38Q38 35 41 37M47 37Q50 35 53 38', 1.5)}${fill('M44 45Q48 50 43 50Z', '#d49a78', .9)}${fill('M31 52Q37 48 43 52 49 48 56 52 56 70 43 78 31 70 31 52Z', '#efe6cf')}${line('M38 58Q38 66 42 72M48 58Q49 66 45 72', 1)}
<g class="lamp"><circle cx="92" cy="60" r="34" fill="url(#lamp)"/>${line('M70 84Q80 76 84 44', 9, RIM)}${line('M70 84Q80 76 84 44', 6)}${line('M70 84Q80 76 84 44', 3.4, '#4a76a8')}${line('M80 41Q88 34 92 44', 2, RIM)}${fill('M85 50 92 43 99 50Z', '#c99a3e')}${fill('M85 50H99V70H85Z', '#ffe9a8')}<path class="flame" d="M92 67Q86 62 91 54 98 60 92 67Z" fill="#f0782c"/>${fill('M83 70H101V74H83Z', '#c99a3e')}</g></svg>`;

// 頭巾をぬいだ師匠。帽子も羽根も姿かたちもピロと同じで、色だけがあせている
const BEARD = `<path d="M-8-45Q-9-25 5-18 16-26 14-45 10-39 5-42 0-39-8-45Z" fill="#e9e4d8" stroke="${INK}" stroke-width="1.6"/><path d="M0-36Q2-28 5-24M8-37Q9-31 7-27M-1-50Q2-52 5-50M9-50Q12-52 14-50" fill="none" stroke="#a49d90" stroke-width="1.2"/>`;
// 着ているのは青い衣のまま。先に置き換えてから、残りの赤（帽子）を褪せさせる
export const elder = figure.replace(/(d="M(?:-7-41|7-32)Q[^"]*" fill=")#b43a28/g, '$1#2d4a72').replaceAll('#b43a28', '#8f5a50').replaceAll('#7d241b', '#5f3c37').replaceAll('#6b4326', '#d9d4c8').replaceAll('#ecc79c', '#d8b592').replaceAll('#ef7a2a', '#8d8478').replaceAll('#ffd66b', '#b8ae9c').replaceAll('#e2b04a', '#a08d5c')
  .replace('<g class="plume">', BEARD + '<g class="plume">');
