// その言語の文に出てくる字。英数字と記号は、いつも入れる
const ASCII = Array.from({ length: 95 }, (_, k) => String.fromCharCode(32 + k));
export async function charsOf(langs: string[]): Promise<string[]> {
  const texts = await Promise.all(langs.map(async l => JSON.stringify((await import(`../src/locales/${l}.ts`)).words)));
  return [...new Set([...ASCII, ...texts.join('').normalize('NFC')])].filter(c => c >= ' ').sort();
}
