import { execFileSync as run } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const atlas = {};
function sheet(name, rows) {
  for (const [y, b, xs, keys] of rows)
    for (let i = 1; i < xs.length; i++) {
      let key = keys[i - 1],
        x = xs[i - 1];
      atlas[key] = [name, x, y, xs[i] - x, b - y];
    }
  run('convert', [
    'assets/src/' + name + '.png',
    '-strip',
    '-quality',
    '94',
    'assets/' + name + '.webp',
  ]);
}
sheet(
  'cast',
  [
    [267, 498, [0, 205, 397, 579, 705, 889, 1066, 1254]],
    [500, 687, [0, 192, 386, 556, 698, 886, 1062, 1254]],
    [688, 877, [0, 176, 370, 558, 671, 899, 1064, 1254]],
    [879, 1087, [0, 191, 387, 552, 695, 900, 1050, 1254]],
    [1094, 1254, [0, 214, 430, 632, 833, 1035, 1254]],
  ].map(([a, b, x], i) => [a, b, x, x.map((_, j) => i + 1 + '-' + j)]),
);
sheet('dock', [
  [749, 1014, [9, 1244], ['bg']],
  [
    1040,
    1254,
    [0, 183, 368, 480, 642, 798, 930, 1071, 1254],
    ['plate', 'beam', 'rail', 'anchor', 'pipe', 'can', 'bag', 'wheel'],
  ],
]);
// Source cells from the studio walk sheet and burger action sheet.
const walk = 'assets/src/walk.png',
  poses = 'assets/src/poses.png';
const motion = 'assets/src/motion.png';
const frames = [
  [walk, '600x596+600+598'],
  [motion, '512x480+0+0'],
  [motion, '512x480+1024+0'],
  [motion, '512x544+0+480'],
  [poses, '624x621+630+0'],
  [poses, '624x627+630+627'],
  [poses, '627x627+0+627'],
  [motion, '512x544+1024+480'],
  [motion, '512x480+512+0'],
  [motion, '512x544+512+480'],
];
const args = [];
frames.forEach(([file, crop], i) => {
  args.push(
    '(',
    file,
    '-gravity',
    'NorthWest',
    '-crop',
    crop,
    '+repage',
    '-trim',
    '+repage',
    '-resize',
    '188x216',
    '-gravity',
    'South',
    '-background',
    'none',
    '-extent',
    '192x220',
    ')',
  );
  atlas['0-' + i] = ['hero', 192 * i, 0, 192, 220];
});
run('convert', [...args, '+append', '-quality', '96', 'assets/hero.webp']);
run('convert', [
  poses,
  '-crop',
  '627x624+0+0',
  '+repage',
  '-trim',
  '+repage',
  '-resize',
  '500x500',
  '-background',
  'none',
  '-gravity',
  'center',
  '-extent',
  '512x512',
  'assets/icon.png',
]);
// Compose one landscape title card shared by preloader and menu.
const title = ['-font', 'DejaVu-Sans-Bold', '-gravity', 'NorthWest'];
for (const [label, size, x, y, fill] of [
  ['POPEYE', 86, 702, 70, '#fff1ca'],
  ['BURGER', 109, 627, 158, '#ffbd39'],
]) {
  for (const [offset, stroke, weight, color] of [
    [9, '#201a25', 17, '#9b2e22'],
    [0, '#201a25', 12, fill],
    [0, 'none', 0, fill],
  ])
    title.push(
      '-pointsize',
      String(size),
      '-stroke',
      stroke,
      '-strokewidth',
      String(weight),
      '-fill',
      color,
      '-annotate',
      '+' + x + '+' + (y + offset),
      label,
    );
}
run('convert', [
  '-size',
  '1280x720',
  'gradient:#134857-#faac64',
  '(',
  'assets/src/dock.png',
  '-crop',
  '1235x262+9+750',
  '+repage',
  '-resize',
  '1910x405!',
  '-gravity',
  'East',
  '-crop',
  '1280x405+0+0',
  '+repage',
  '(',
  '-size',
  '1280x405',
  'gradient:black-white',
  '-level',
  '0%,22%',
  ')',
  '-compose',
  'CopyOpacity',
  '-composite',
  ')',
  '-gravity',
  'South',
  '-compose',
  'Over',
  '-composite',
  '(',
  poses,
  '-gravity',
  'NorthWest',
  '-crop',
  '627x624+0+0',
  '+repage',
  '-resize',
  '695x695',
  ')',
  '-gravity',
  'SouthWest',
  '-geometry',
  '-65-12',
  '-composite',
  ...title,
  '-quality',
  '95',
  'assets/cover.webp',
]);
atlas.cover = ['cover', 0, 0, 1280, 720];
writeFileSync('js/atlas.js', 'export default ' + JSON.stringify(atlas));
