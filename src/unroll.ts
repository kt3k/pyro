// 地図を出すときの演出。巻物が開き、飛び出す絵本のように景色が起き上がって、道と番号がつながる
import { act as move, cue as ring, hurried, wait } from './act.ts';
import { $ } from './dom.ts';
import { arrive } from './hero.ts';
import { DOWN, UP } from './world.ts';

const OUT = 'cubic-bezier(.2,.8,.3,1)', POP = 'cubic-bezier(.3,1.5,.5,1)';
const LEAF = 105;                                          // 起き上がる景色の1枚の、おおよその高さ

interface Leaf { art: string[]; l: number; t: number; r: number; b: number; ground: boolean }

// 見えている景色だけを、奥から手前へ重なる何枚かの絵に分けて、元の絵の上に置く。
// 部品は2万を超えるので1つずつは動かさず、この薄い層だけを動かす
function leaves(): { e: SVGSVGElement; bottom: number; ground: boolean }[] {
  const out: ReturnType<typeof leaves> = [], places = [...$('road').querySelectorAll('.place')];
  for (const [n, place] of places.entries()) {
    const box = place.getBoundingClientRect(), svg = place.firstElementChild as SVGSVGElement;
    if (box.bottom < 0 || box.top > innerHeight) continue;
    // 地図は横だけ画面幅に合わせて縮むので、縦と横の倍率は別になる
    const view = svg.viewBox.baseVal, kx = view.width / box.width, ky = view.height / box.height, list: Leaf[] = [];
    const kids = [...svg.children].map(e => ({ e, b: e.getBoundingClientRect() })), floor = kids.findIndex(({ b }) => b.height > box.height * .7);
    // 世界の境にかかる海岸や並木は、継ぎ目を隠しているので、地面と一緒に最初から出しておく
    const edge = (b: DOMRect, from: number) => b.bottom > from - 14 && b.top < from + DOWN + 14;
    const seam = (b: DOMRect) => n > 0 && edge(b, box.top + UP) || n < places.length - 1 && edge(b, box.bottom - DOWN);
    kids.forEach(({ e, b }, i) => {
      if (!b.width || b.bottom < 0 || b.top > innerHeight) return;
      const ground = i <= floor || b.height > 420 || seam(b), l = Math.max(b.left, -40) - 6, r = Math.min(b.right, innerWidth + 40) + 6, t = Math.max(b.top, -200) - 6, bottom = Math.min(b.bottom, innerHeight + 200) + 6;
      const last = list[list.length - 1];
      const fits = last && last.ground === ground && (ground || Math.max(last.b, bottom) - Math.min(last.t, t) < Math.max(LEAF, last.b - last.t));
      if (!fits) list.push({ art: [e.outerHTML], l, t, r, b: bottom, ground });
      else { last.art.push(e.outerHTML); last.l = Math.min(last.l, l); last.t = Math.min(last.t, t); last.r = Math.max(last.r, r); last.b = Math.max(last.b, bottom); }
    });
    const html = list.map(({ art, l, t, r, b }) => `<svg class="leaf" style="left:${l - box.left}px;top:${t - box.top}px;width:${r - l}px;height:${b - t}px" viewBox="${(l - box.left) * kx + view.x} ${(t - box.top) * ky + view.y} ${(r - l) * kx} ${(b - t) * ky}" preserveAspectRatio="none">${art.join('')}</svg>`).join('');
    svg.insertAdjacentHTML('afterend', html);
    place.querySelectorAll<SVGSVGElement>(':scope>.leaf').forEach((e, i) => out.push({ e, bottom: list[i].b, ground: list[i].ground }));
  }
  return out;
}

// bare なら巻物を出さない。タイトルから来たときは、煙が巻物の代わりになる
// after は、始めるまでの間。暗転が明けるのを待つ
export async function unroll(live: () => boolean, bare = false, after = 0) {
  if (hurried()) return;
  const act: typeof move = (e, frames, ms, opt = {}) => move(e, frames, ms, { ...opt, delay: after + (opt.delay as number ?? 0) });
  const cue: typeof ring = (name, ms = 0, v) => ring(name, after + ms, v);
  const road = $('road'), H = innerHeight, omen = $('omen');
  const seen = (s: string) => [...road.querySelectorAll<HTMLElement>(s)].map(e => ({ e, b: e.getBoundingClientRect() })).filter(({ b }) => b.bottom > -20 && b.top < H + 20);
  const nodes = seen('.node'), names = seen('.name'), alive = seen('.alive'), sheets = leaves();
  road.classList.add('building');
  // 手前（画面の下）から奥へ順に。y が下ほど早い
  const late = (y: number, from: number, span: number) => from + (1 - Math.max(0, Math.min(1, y / H))) * span;

  // 1. 巻物が中央から上下に開く
  if (!bare) omen.innerHTML = '<div class="roll up"></div><div class="roll down"></div>';
  omen.querySelectorAll('.roll').forEach((e, k) => act(e, { transform: ['none', `translateY(${k ? '' : '-'}${H / 2 + 60}px)`] }, 1000, { delay: 120, easing: 'cubic-bezier(.6,0,.2,1)' }));

  cue(bare ? 'puff' : 'scroll', 120);
  for (let k = 0; k < 6; k++) cue('flap', 480 + k * 170, k);

  // 2. 地面ははじめから描いてあり、景色が根元を軸に起き上がる
  for (const { e, bottom, ground } of sheets) {
    if (!ground) act(e, [{ transform: 'perspective(700px) rotateX(-92deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'perspective(700px) rotateX(16deg)', opacity: 1, offset: .62 }, { transform: 'perspective(700px) rotateX(-6deg)', offset: .82 }, { transform: 'perspective(700px) rotateX(0)', opacity: 1 }], 720, { delay: late(bottom, 620, 1150), easing: 'ease-out' });
  }

  // 3. 道が下から伸び、番号と名札が順に置かれる
  // 道は常に上へ進む。点線の間隔を保ったまま、縁と道と点線を同じ高さまで見せる
  const route = road.querySelector<SVGSVGElement>(':scope>svg')!, top = route.getBoundingClientRect().top;
  const reveal = (y: number) => `inset(${Math.max(0, y - top)}px 0 0)`;
  act(route, { clipPath: [reveal(H + 30), reveal(-30)] }, 1250, { delay: 1050, fill: 'backwards' });
  for (const { e, b } of nodes) act(e, [{ transform: 'translateY(-46px) scale(.2) rotate(-120deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 480, { delay: late(b.bottom, 1150, 1150), easing: POP });
  for (const { e, b } of names) act(e, { transform: ['translateX(-240px)', 'none'] }, 520, { delay: late(b.top, 1300, 1000), easing: POP });
  nodes.forEach(({ b }, k) => cue('peg', late(b.bottom, 1150, 1150) + 280, k));
  // いつも動いている船や風車は transform を使っているので、scale で重ねる
  for (const { e, b } of alive) act(e, { scale: ['0', '1'], opacity: [0, 1] }, 600, { delay: late(b.bottom, 1250, 900), easing: POP });
  arrive(after + 1900);                                            // 最後に自分が足もとから生えてくる
  act($('top'), { transform: ['translateY(-110%)', 'none'] }, 450, { delay: 2250, easing: OUT });
  act($('foot'), { transform: ['translateY(120%)', 'none'] }, 450, { delay: 2400, easing: OUT });
  await wait(after + 2900);
  if (!live()) return;
  // 元の絵を下に出してから層を外し、入れ替わりが見えないようにする
  road.classList.remove('building');
  omen.innerHTML = '';
  await wait(200);
  if (live()) for (const e of $('road').querySelectorAll('.leaf')) e.remove();
}
