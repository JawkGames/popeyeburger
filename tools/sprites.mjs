import { execFileSync as run } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const atlas = {};
function sheet(name, rows) {
  let args = [];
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
    [0, 266, [0, 206, 422, 619, 815, 1039, 1254]],
    [267, 498, [0, 205, 397, 579, 705, 889, 1066, 1254]],
    [500, 687, [0, 192, 386, 556, 698, 886, 1062, 1254]],
    [688, 877, [0, 176, 370, 558, 671, 899, 1064, 1254]],
    [879, 1087, [0, 191, 387, 552, 695, 900, 1050, 1254]],
    [1094, 1254, [0, 214, 430, 632, 833, 1035, 1254]],
  ].map(([a, b, x], i) => [a, b, x, x.map((_, j) => i + '-' + j)]),
);
sheet('dock', [
  [10, 730, [10, 1244], ['cover']],
  [749, 1014, [9, 1244], ['bg']],
  [
    1040,
    1254,
    [0, 183, 368, 480, 642, 798, 930, 1071, 1254],
    ['plate', 'beam', 'rail', 'anchor', 'pipe', 'can', 'bag', 'wheel'],
  ],
]);
run('convert', [
  'assets/src/dock.png',
  '-crop',
  '576x576+10+10',
  '+repage',
  '-resize',
  '512x512',
  'assets/icon.png',
]);
writeFileSync('js/atlas.js', 'export default ' + JSON.stringify(atlas));
