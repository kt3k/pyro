// 使う文字だけに絞ったフォントを Google Fonts から取り、src/fonts/ に置く。文を直して字が増えたら npm run fonts で作り直す(足りないと npm test が落ちる)
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { FONTS } from '../src/fonts/list.ts';
import { charsOf } from './chars.ts';

const DIR = new URL('../src/fonts/', import.meta.url);
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';   // woff2 で受け取る
const get = async (url: string) => {
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 120)}`);
  return r;
};
const css: string[] = [], files = new Map<string, Uint8Array>();
for (const [family, { weights, langs }] of Object.entries(FONTS)) {
  const chars = await charsOf(langs), spec = family.replaceAll(' ', '+') + (weights.length > 1 || weights[0] !== 400 ? `:wght@${weights.join(';')}` : '');
  const parts = Array.from({ length: Math.ceil(chars.length / 400) }, (_, k) => chars.slice(k * 400, (k + 1) * 400));   // URL が長くなりすぎないように分ける
  const sheets = await Promise.all(parts.map(async p => (await get(`https://fonts.googleapis.com/css2?family=${spec}&text=${encodeURIComponent(p.join(''))}`)).text()));
  const faces = sheets.flatMap(s => s.match(/@font-face \{[^}]*\}/g) ?? []), seen = new Map<string, string>();
  for (const face of faces) {
    const url = face.match(/url\(([^)]+)\)/)![1], weight = face.match(/font-weight: (\d+)/)![1];
    if (!seen.has(url)) {
      const name = `${family.toLowerCase().replaceAll(' ', '-')}-${seen.size + 1}.woff2`;
      seen.set(url, name);
      files.set(name, new Uint8Array(await (await get(url)).arrayBuffer()));
    }
    const range = face.match(/unicode-range: ([^;]+);/)![1];
    css.push(`@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(./${seen.get(url)}) format("woff2");unicode-range:${range.replaceAll(' ', '')}}`);
  }
  console.log(family, chars.length, '字', [...seen.values()].reduce((n, f) => n + files.get(f)!.length, 0), 'バイト');
}
for (const f of readdirSync(DIR)) if (f.endsWith('.woff2')) rmSync(new URL(f, DIR));
for (const [f, data] of files) writeFileSync(new URL(f, DIR), data);
writeFileSync(new URL('fonts.css', DIR), `/* scripts/fonts.ts が作る。手で直さない */\n${css.join('\n')}\n`);
