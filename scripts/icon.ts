// アプリのアイコンを、ゲームの絵(錬成陣と火の鳥)から作る。Playwright が要る: npm i --no-save playwright && node scripts/icon.ts
import { createRequire } from 'node:module';
import { DEFS } from '../src/ink.ts';
import { firebird } from '../src/lore.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = new URL('../', import.meta.url).pathname, RES = 'app/android/app/src/main/res/mipmap-xxxhdpi/';
const at = (k: number, r: number) => [512 + Math.sin(k * Math.PI / 3) * r, 512 - Math.cos(k * Math.PI / 3) * r].map(v => v.toFixed(1));
const tri = (o: number) => `M${[0, 2, 4].map(k => at(o + k, 376).join(' ')).join('L')}Z`;
const paints = `<defs><radialGradient id="sky" cy=".56" r=".72"><stop offset="0" stop-color="#5a2b3c"/><stop offset=".45" stop-color="#2b1d3d"/><stop offset="1" stop-color="#120e1f"/></radialGradient>
<linearGradient id="au" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#dba24a"/><stop offset="1" stop-color="#8f5a22"/></linearGradient>
<radialGradient id="blaze"><stop offset="0" stop-color="#ffb347" stop-opacity=".8"/><stop offset=".55" stop-color="#e2541f" stop-opacity=".3"/><stop offset="1" stop-color="#e2541f" stop-opacity="0"/></radialGradient></defs>`;
const sky = '<rect width="1024" height="1024" fill="url(#sky)"/>';
const ring = `<g fill="none" stroke="url(#au)"><circle cx="512" cy="512" r="420" stroke-width="26"/><circle cx="512" cy="512" r="376" stroke-width="7"/><path d="${tri(0)}${tri(1)}" stroke-width="8" opacity=".5"/></g>`
  + [0, 1, 2, 3, 4, 5].map(k => { const [x, y] = at(k, 398); return `<circle cx="${x}" cy="${y}" r="27" fill="#1a1328" stroke="url(#au)" stroke-width="10"/>`; }).join('');
const bird = `<g transform="translate(508 428) scale(5.3)">${firebird()}</g>`;
const mark = `${ring}<circle cx="512" cy="500" r="400" fill="url(#blaze)"/>${bird}`;
const inset = (art: string) => `<g transform="translate(512 512) scale(.68) translate(-512 -512)">${art}</g>`;   // 端末が丸や四角に切り抜くので、中央の 66/108 に収める
const white = (art: string) => art.replace(/<path[^>]*url\(#(?!feather)[^>]*>/g, '').replace(/<(circle|ellipse)[^>]*url\([^>]*>/g, '').replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#fff"');

const browser = await chromium.launch();
async function draw(file: string, size: number, art: string, clear = false) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0"><div style="position:absolute">${DEFS}</div><svg style="display:block" width="${size}" height="${size}" viewBox="0 0 1024 1024" stroke-linecap="round" stroke-linejoin="round">${paints}${art}</svg>`);
  await page.screenshot({ path: ROOT + file, omitBackground: clear });
  await page.close();
}
const round = `<clipPath id="r"><rect width="1024" height="1024" rx="200"/></clipPath><g clip-path="url(#r)">${sky}${mark}</g>`;
await draw('app/ios/Sources/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png', 1024, sky + mark);
await draw('store/icon-512.png', 512, sky + mark);
await draw('public/icon.png', 180, sky + mark);
await draw(RES + 'ic_launcher.png', 192, round, true);
await draw(RES + 'ic_launcher_foreground.png', 432, inset(mark), true);
await draw(RES + 'ic_launcher_monochrome.png', 432, inset(white(bird)), true);
await browser.close();
