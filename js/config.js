export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~9867448703',
  interstitialId: 'ca-app-pub-7983529419004158/9021270895',
  rewardedId: 'ca-app-pub-7983529419004158/1988958682',
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/1919153419',
  isTestMode: false,
  interstitialCooldown: 110,
  afterRewardQuiet: 45,
};
export const C = {
  surum: '0.02',
  fps: 60,
  speed: 226,
  climb: 177,
  assist: 28,
  buffer: 0.16,
  lives: 3,
  extra: 20000,
  cans: 3,
  power: 5,
  boost: 1.25,
  flex: 0.23,
  respawn: 4,
  immune: 3,
  bonusEvery: 16,
  bonusTime: 7,
  bonus: [400, 600, 0, 1000],
  width: 148,
  fall: 515,
  segment: 15,
  drop: 100,
  rider: 250,
  plate: 800,
  tip: 1200,
  growth: 0.026,
  cap: 1.85,
  maxFoes: 9,
  hitX: 30,
  hitY: 38,
  intro: 2.8,
  clear: 2.2,
  lowFPS: 46,
};
export const enemies = [
  { speed: 68, climb: 60, ai: 'hunt', unlock: 1, points: 250 },
  { speed: 117, climb: 39, ai: 'cut', unlock: 2, points: 320 },
  { speed: 87, climb: 77, ai: 'burst', unlock: 4, points: 420 },
  { speed: 98, climb: 84, ai: 'fly', unlock: 7, points: 500 },
];
const designs = [
  ['0258 146 0378 258 047', 0, '00'],
  ['137 0258 146 0368', 1, '01'],
  ['02468 157 038', 2, '100'],
  ['158 036 248 057 136', 3, '012'],
  ['047 258 036 157', 2, '021'],
  ['0268 148 057 1368 247', 1, '112'],
  ['058 136 247', 0, '013'],
  ['027 148 036 257 148', 3, '0123'],
  ['147 026 358 147', 1, '1210'],
  ['038 157 246 038 257', 2, '0213'],
  ['026 158 037 148', 3, '1120'],
  ['148 025 378', 0, '1230'],
  ['047 136 258 047 138', 1, '01212'],
  ['128 056 237 168', 3, '00231'],
  ['037 268 145 038 246', 0, '11023'],
  ['158 026 347', 2, '21230'],
  ['028 147 036 258 137', 3, '13021'],
  ['137 046 258 037', 1, '21213'],
  ['026 157 048 136 257', 0, '001231'],
  ['048 136 257', 3, '211302'],
  ['137 058 246 137', 2, '112320'],
  ['027 146 358 026 147', 1, '132012'],
  ['036 158 247 038', 0, '123121'],
  ['148 027 136 258 047', 2, '0123123'],
];
const layouts = [
  [322, 534, 746, 958],
  [306, 510, 770, 974],
  [339, 539, 741, 941],
  [310, 561, 756, 970],
];
function stage([rails, k, set], level) {
  const ladders = rails
    .split(' ')
    .map((s) => Array.from(s, (n) => 224 + 104 * Number(n)));
  const floors = Array.from(
    { length: ladders.length + 1 },
    (_, i) => 138 + (i * 414) / ladders.length,
  );
  return {
    floors,
    ladders,
    columns: layouts[k],
    plates: layouts[k],
    set: Array.from(set, Number),
    priority: (level + k) % 4,
  };
}
export const stages = designs.map((d, i) => stage(d, i + 1));
export function layout(n) {
  if (n <= stages.length) return stages[n - 1];
  let seed = n;
  const rng = (m) => (seed = (seed * 16807) % 2147483647) % m;
  const rails = Array.from({ length: 3 + rng(3) }, () =>
    [rng(3), 3 + rng(3), 6 + rng(3)].join(''),
  ).join(' ');
  return stage(
    [
      rails,
      rng(4),
      Array.from(
        { length: Math.min(C.maxFoes, 7 + Math.floor((n - 25) / 5)) },
        () => rng(4),
      ).join(''),
    ],
    n,
  );
}
