import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { charsOf } from '../scripts/chars.ts';
import { FONTS } from './fonts/list.ts';

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('文に出てくる字が、同梱のフォントに入っている。足りなければ npm run fonts', async () => {
  const css = read('src/fonts/fonts.css');
  for (const [family, { weights, langs }] of Object.entries(FONTS)) for (const w of weights) {
    const ranges = [...css.matchAll(new RegExp(`"${family}";font-weight:${w};.*unicode-range:([^}]+)`, 'g'))].flatMap(m => m[1].split(',').map(r => r.slice(2).split('-').map(h => parseInt(h, 16))));
    assert.ok(ranges.length, `${family} ${w}`);
    const lacks = (await charsOf(langs)).filter(c => !ranges.some(([a, b = a]) => a <= c.codePointAt(0)! && c.codePointAt(0)! <= b));
    assert.deepEqual(lacks, [], family);
  }
});
test('gawa の版が、Web と iOS と Android でそろっている', () => {
  const web = JSON.parse(read('package.json')).dependencies['@kt3k/gawa'];
  assert.equal(read('app/ios/project.yml').match(/exactVersion: (\S+)/)![1], web);
  assert.equal(read('app/android/gradle.properties').match(/^gawaVersion=(\S+)$/m)![1], web);
});
