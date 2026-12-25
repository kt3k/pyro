// 問題の画面に添える、小さな舞台。いる世界の景色と住人が、問題ごとに少しずつ違う顔ぶれで並ぶ
import { backdrop } from './backdrop.ts';
import { figure } from './hero.ts';
import { C, INK, flat, ink, oval, pick, range, tex, put, reseed, rnd } from './ink.ts';
import * as L from './life.ts';
import * as O from './lore.ts';
import * as A from './scenery.ts';
import { PLACES } from './world.ts';

const TRUCE = `<svg class="truce" viewBox="-4 -44 40 48" aria-hidden="true"><path d="M0 2V-42" stroke="${INK}" stroke-width="4.500"/><path d="M0 2V-42" stroke="#a87a48" stroke-width="2"/><path class="cloth" d="M1-41Q9-46 17-41T33-41V-21Q25-16 17-21T1-21Z" fill="#f6efdc" stroke="${INK}" stroke-width="1.800"/></svg>`;
type Item = [art: string | (() => string), size: number, how?: string];
interface Set { ground: [back: string, front: string]; back: Item[]; folk: Item[]; sky: Item[] }
const birds: Item = [() => A.birds(3).replaceAll(INK, C.bone), 1.5, 'drift']   /* 暗い所でも見える色に */, cloud: Item = [A.cloud(), .62, 'drift'];
const SETS: Set[] = [
  { ground: ['#2f5a66', '#24465a'], back: [[A.lighthouse, .6], [A.ship, .5, 'bob'], [A.serpent, .4, 'bob'], [L.kraken, .52, 'bob']], folk: [[L.mermaid, .6, 'bob'], [A.whale, .36, 'bob'], [A.boat, .95, 'bob'], [A.fish(C.red), .8, 'bob'], [put(0, -12, 1, O.egg), .9, 'bob']], sky: [birds, cloud, [A.wind, .4, 'drift']] },
  { ground: ['#5a6138', '#474f2e'], back: [[A.pine, 1], [A.oak, .95], [A.pine, .85], [A.scorched, .8]], folk: [[L.stag, .62], [L.doe, .8], [L.unicorn, .58], [L.boar, .72], [L.hound(), .7], [L.hunter, 1.05], [L.traveller, 1.1]], sky: [birds, [A.moon, .36], cloud] },
  { ground: ['#a5873f', '#86702f'], back: [[A.house, .72], [A.barn, .55], [A.hay, 1.5], [A.oak, .85], [A.inn(C.red), .58]], folk: [[L.ox, .75], [A.sheep(), 1.3], [L.goose, 1.2], [() => L.reaper(C.red), 1.15], [L.cart, .55], [L.pointer, 1.15]], sky: [[A.sunFace, .52, 'turn'], cloud, birds] },
  { ground: ['#9c8560', '#7e6a4b'], back: [[A.house, .75], [A.cityHall, .56], [A.gate, .66], [A.apothecary, .62], [A.cathedral, .32]], folk: [[L.juggler, 1.15], [L.monk, 1.2], [L.bearer, 1.1], [() => L.folk(), 1.2], [A.stall(C.red), 1.05], [A.fountain, .95], [L.goose, 1.1]], sky: [[put(0, -16, 1, O.bell), 1.05, 'swing'], birds, cloud] },
  { ground: ['#6b5a5c', '#524449'], back: [[A.pine, .95], [A.giant, .46], [A.falls, .48], [A.smithy, .58], [A.pine, .8]], folk: [[A.dragon, .3], [L.goat, 1.05], [() => L.miner(C.red), 1.15], [A.oreCart, 1.15], [A.bones, .5], [A.crystal(C.blue), .9]], sky: [[A.moon, .36], birds, cloud] },
  { ground: ['#46527e', '#36406a'], back: [[A.armillary, .56], [O.athanor, .5], [A.abbey, .5], [A.belfry, .3]], folk: [[L.unicorn, .58], [put(0, -13, 1, O.chick), 1, 'bob'], [L.pointer, 1.15], [L.monk, 1.2], [L.traveller, 1.1], [A.sheep(), 1.2]], sky: [[A.moon, .42], [A.sunFace, .5, 'turn'], cloud] },
];
// 列から重ならないように n 個選ぶ
const draw = (list: Item[], n: number) => { const rest = [...list]; return Array.from({ length: n }, () => { const e = pick(rest); rest.splice(rest.indexOf(e), 1); return e; }); };
const bit = ([art, s, how = 'idle']: Item, x: number, y: number, flip = false) =>
  `<g class="bit" transform="translate(${x} ${y})"><g class="${how}" style="animation-delay:${-rnd(0, 9).toFixed(1)}s">${put(0, 0, s, typeof art === 'string' ? art : art(), flip)}</g></g>`;

export function diorama(no: number): { ground: string; sky: string; back: string } {
  const world = Math.floor((no - 1) / 10) % PLACES.length, { ground, back, folk, sky } = SETS[world];
  reseed(no * 37 + 11);
  const shift = () => rnd(-7, 7), [b1, b2, b3] = draw(back, 3), three = rnd() < .6, people = draw(folk, three ? 3 : 2), spots = three ? [222, 282, 344] : [242, 322];
  const [s1, s2] = draw(sky, 2), water = !world;
  const hill = `M-60 110V${62 + shift() / 2}Q60 ${50 + shift()} 160 68T450 ${60 + shift() / 2}V110Z`, near = water ? 'M-60 110V84Q90 74 172 88 200 93 214 110Z' : `M-60 110V84Q110 ${78 + shift() / 3} 240 86T450 84V110Z`;
  const waves = water ? ink('M150 82q8-6 16 0t16 0M250 76q8-6 16 0t16 0M330 88q8-6 16 0t16 0M206 96q8-6 16 0t16 0M290 98q8-6 16 0t16 0', 1.4, C.bone, .5) : '';
  const flecks = flat(range(64, k => oval(k * 71 % 390, 85 + k * 13 % 16, 1 + k % 3, .7)).join(''), C.bone, .35);
  const trim = [A.splash, A.fern, A.sheaf, ink('M-16 0H0M3 0H17M-9-4H9', 2, C.stone), A.crystal(C.blue), A.star(7)][world];
  const floor = `<svg class="stage" viewBox="0 0 390 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${flat(hill, ground[0])}${ink(hill, 1.5, C.goldLight, .5)}${tex(hill, 'grain', .65)}`
    + bit(b1, 34 + shift(), 62) + bit(b2, 98 + shift(), 66) + bit(b3, 366 + shift(), 70, rnd() < .5)
    + waves + flat(near, water ? '#a08a58' : ground[1]) + ink(near, 1.3, '#fff3c4', .6) + flecks
    + [124, 206, 371].map(x => put(x, 96, world === 4 ? .36 : .56, trim)).join('') + flat(oval(178, 96, 21, 3), '#100b19', .47)
    + people.map((p, k) => bit(p, spots[k] + shift(), water ? 88 : 90, rnd() < .5)).join('')
    + `</svg><span class="hero">${figure}${TRUCE}</span>`;
  return { ground: floor, sky: `<svg class="sky l" viewBox="-32 -26 64 52" aria-hidden="true">${bit(s1, 0, 0)}</svg><svg class="sky r" viewBox="-32 -26 64 52" aria-hidden="true">${bit(s2, 0, 0, true)}</svg>`, back: backdrop(no, world, ground[1]) };
}
