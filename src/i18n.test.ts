import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGS, choose } from './i18n.ts';

test('どの言語にも、同じ差し込み口を持つ文がそろっている', async () => {
  const slots = (s: string) => [...s.matchAll(/\{\w+\}/g)].map(String).sort().join();
  const { words: ja } = await LANGS.ja.load();
  for (const code in LANGS) {
    const { words } = await LANGS[code].load();
    assert.deepEqual(Object.keys(words).sort(), Object.keys(ja).sort(), code);
    assert.deepEqual([words.shapes, words.worlds, words.names, words.tale].map(a => new Set(a).size), [3, 6, 27, 16], code);
    for (const [k, v] of Object.entries(ja)) if (typeof v === 'string') {
      const text = (words as unknown as Record<string, string>)[k];
      assert.ok(text.trim(), `${code} ${k}`);
      assert.equal(slots(text), slots(v), `${code} ${k}`);
    }
  }
});

test('端末の言語から選ぶ', () => {
  assert.deepEqual([['ja-JP'], ['zh-Hant-HK'], ['zh-TW'], ['zh'], ['pt-BR'], ['sv', 'de-AT'], ['sv'], []].map(choose), ['ja', 'zh-TW', 'zh-TW', 'zh-CN', 'pt', 'de', 'en', 'en']);
});
