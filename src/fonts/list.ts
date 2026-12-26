// 同梱するフォントと、それを使う言語。文字は、その言語の文に出てくるものだけを入れる
const LATIN = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl', 'ru'];
export const FONTS: Record<string, { weights: number[]; langs: string[] }> = {
  'Pirata One': { weights: [400], langs: [] },               // 題字
  'Grenze Gotisch': { weights: [700], langs: [] },           // 元素と地図の数字
  'Alegreya': { weights: [500, 800], langs: LATIN },
  'Kaisei Tokumin': { weights: [500, 800], langs: ['ja'] },
  'Gowun Batang': { weights: [400, 700], langs: ['ko'] },
  'Noto Serif SC': { weights: [500, 800], langs: ['zh-CN'] },
  'Noto Serif TC': { weights: [500, 800], langs: ['zh-TW'] },
  'Noto Serif Devanagari': { weights: [500, 800], langs: ['hi'] },
  'Noto Naskh Arabic': { weights: [500, 700], langs: ['ar'] },
};
export const fontOf = (lang: string) => Object.keys(FONTS).find(f => FONTS[f].langs.includes(lang))!;
