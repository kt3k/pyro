// 開いて最初に出る、KT3K STUDIO のロゴ。黒い画面に浮かんで、消える。
// 字形は GitHub の組織のアイコン（460 × 460）を写したもの。黒地に置くので、アイコンの地の銀色を文字のほうに使う
import { act, cue, wait } from './act.ts';

const GLYPHS = [
  'M94 145H121.7L121 187.5 137 145H166L144 194 171.5 246.5H139.5L121 200 121.7 246.5H87Z',
  'M171 146H229V170H213.7V247.5H186V170H171Z',
  'M237.5 175C239 156 252 144 270 144 288 144 302 156 302 174 302 183 298 190.5 290 194.5 299 199 303 207.5 303 218 303 237 290 249.2 270 249.2 250 249.2 236.5 237 235 217.5H262C263 223.5 265 227 269 227 274 227 276.5 223 276.5 217 276.5 210 272 206 261 207V185.5C271 186 275 182 275 174.5 275 169.5 273 166.5 269.5 166.5 266 166.5 264 169.5 264 175Z',
  'M316 145H343.3L342.5 187.5 359 145H388L366 194 393.3 246.5H361L342.5 200 343.3 246.5H309Z',
  'M91.5 253.5C85 250 78 249 71 249 52 249 40.7 262 40.7 282 40.7 296 48 303.5 57 311 63 316 66.7 318.5 66.7 323.5 66.7 327 63 329 59 329 50 329 40 322 32.3 314.5L18 354H64C84 354 94.5 341 94.5 320 94.5 305 87 297.5 77 290 71 286 68 283 68 280 68 276 71 274 75 274 81 274 87 278 91.5 284.5Z',
  'M98 251H156.5V275H141V352.5H113V275H98Z',
  'M163.5 251H191V321C191 326 194 328.5 198 328.5 202 328.5 205 326 205 321V251H242.5L232.5 269V320C232.5 342 219 354 198 354 177 354 163.5 342 163.5 320Z',
  'M246.5 251H270C300 251 317 271 317 302 317 334 300 352.5 270 352.5H246.5ZM274 276V328C284 328 289 318 289 302 289 286 284 276 274 276Z',
  'M329 251H356L359.3 352.5H326Z',
  'M406.3 248.8C430 248.8 445 271 445 301.5 445 332 430 354.2 406.3 354.2 382.5 354.2 367.5 332 367.5 301.5 367.5 271 382.5 248.8 406.3 248.8ZM406 274.3C399.5 274.3 396 286 396 301.5 396 317 399.5 328.7 406 328.7 412.5 328.7 416.3 317 416.3 301.5 416.3 286 412.5 274.3 406 274.3Z',
];
export const LOGO = `<svg viewBox="18 144 427 211" role="img" aria-label="KT3K STUDIO"><defs><radialGradient id="silver" gradientUnits="userSpaceOnUse" cx="230" cy="215" r="240"><stop stop-color="#f1f2f3"/><stop offset=".5" stop-color="#b9c0c7"/><stop offset="1" stop-color="#7f8b96"/></radialGradient></defs><path fill="url(#silver)" fill-rule="evenodd" d="${GLYPHS.join('')}"/></svg>`;

// ロゴを出し終えて、黒い画面のまま返す。黒い幕は、次の場面の用意ができてから呼んだ側が開ける
export async function studio(front: HTMLElement): Promise<HTMLElement> {
  front.insertAdjacentHTML('beforeend', `<div id="studio">${LOGO}</div>`);
  const night = front.lastElementChild as HTMLElement;
  act(night.firstElementChild!, [{ opacity: 0, transform: 'scale(.97)', offset: 0, easing: 'ease-out' }, { opacity: 1, offset: .32 }, { opacity: 1, offset: .72, easing: 'ease-in' }, { opacity: 0, transform: 'scale(1.03)', offset: 1 }], 2000, { delay: 200, easing: 'linear' });
  cue('logo', 260);
  await wait(2300);
  return night;
}
