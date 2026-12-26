// 師匠。頭巾で顔を隠し、灯を持って、先回りしながらピロを見守っている。正体は docs/story.md
import { apprentice } from './hero.ts';

const INK = '#120f18', RIM = '#cdb98a';
const line = (d: string, w = 1.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const fill = (d: string, c: string, w = 1.6) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`;
const HOOD = 'M20 58Q16 26 36 14 42 4 56 8 50 12 53 18 66 30 62 58 42 68 20 58Z', ROBE = 'M12 104Q12 70 24 56 42 66 60 56 74 68 76 104Z';
export const hooded = `<svg viewBox="0 0 110 104" aria-hidden="true">
<path d="${ROBE}${HOOD}" fill="${RIM}" stroke="${RIM}" stroke-width="5"/>${fill(ROBE, '#27416b')}${fill(ROBE, 'url(#chiaroscuro)', 0)}
${line('M43 70Q36 86 32 104M47 69Q57 88 57 104M17 90L25 94 21 99M66 85L59 89 66 94', 1.8, '#f4bd6a')}${line('M20 100Q22 82 28 70M66 100Q66 84 60 72M44 104V74', 1.2)}${fill('M22 57Q42 70 62 57L58 68Q42 76 27 68Z', 'url(#leaf-gold)')}
${fill(HOOD, '#3569a2')}${fill('M21 56Q17 29 37 15Q43 6 55 8Q34 16 27 40L27 56Z', '#6fa6ba', 0)}
${fill('M28 52Q26 33 43 22Q61 30 58 54L48 63Z', 'url(#leaf-gold)', 1)}
${fill('M38 19L44 10 49 19 44 24Z', '#ffdc85', 1)}${fill('M41 18L44 14 46 18 44 21Z', '#40958e', .8)}${line('M27 52Q24 32 38 22M57 24Q60 34 58 44', 1.1)}${fill('M29 50Q28 28 44 27 58 28 57 50 55 60 43 60 31 60 29 50Z', '#2a2030')}${fill('M32 46Q32 32 44 32 55 32 54 46 52 56 43 56 34 56 32 46Z', '#e8c39c', 1)}
<g class="eyes"><circle cx="39" cy="43" r="2.3" fill="${INK}"/><circle cx="49" cy="43" r="2.3" fill="${INK}"/></g>${line('M35 38Q38 35 41 37M47 37Q50 35 53 38', 1.5)}${fill('M44 45Q48 50 43 50Z', '#d49a78', .9)}${fill('M31 52Q37 48 43 52 49 48 56 52 56 70 43 78 31 70 31 52Z', '#efe6cf')}${line('M38 58Q38 66 42 72M48 58Q49 66 45 72M34 60L36 65M51 60L50 64', 1, '#948076')}${line('M32 54Q39 55 43 51Q48 56 55 54',1.3,'#847171')}
<g class="lamp"><circle cx="92" cy="60" r="34" fill="url(#glow)"/>${line('M69 84Q80 76 84 44', 9, RIM)}${line('M69 84Q80 76 84 44', 6)}${line('M69 84Q80 76 84 44', 3.4, '#4a76a8')}${line('M80 41Q88 34 92 44', 2, RIM)}${fill('M85 50 92 43 99 50Z', 'url(#leaf-gold)')}${fill('M85 50H99V70H85Z', '#ffe9a8')}${line('M85 50L89 54 92 50 95 54 99 50M85 70L88 66M99 70L96 66',1.4,'#99602a')}${fill('M90 74L92 81 95 74Z','#ffdc85',1)}<path class="flame"  d="M92 67Q86 62 91 54 98 60 92 67Z" fill="#f0782c"/>${fill('M83 70H101V74H83Z', 'url(#leaf-gold)')}</g></svg>`;

// 頭巾をぬぎ、懐の古い帽子をかぶった師匠。帽子も羽根も姿かたちもピロと同じで、色だけがあせている
export const elder = apprentice(true);
