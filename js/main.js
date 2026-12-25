import { C } from './config.js';
import { World } from './game.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { platform } from './platform.js';
import { LANGUAGES, t, select, gameTitle } from './i18n.js';
import atlas from './atlas.js';
const w = new World(),
  native = platform.isNativeApp(),
  keys = new Set(),
  pads = new Map(),
  images = {};
if (location.search === '?smoke')
  window.harborState = () => ({
    mode: w.mode,
    stage: w.n,
    x: w.p?.x,
    time: w.time,
    score: w.score,
    cans: w.cans,
    power: w.power,
    assets: Object.keys(images).length,
  });
document.title = gameTitle;
platform.applyBodyClass();
let c,
  canvas,
  buttons = [],
  popup = false,
  busy = false,
  acc = 0,
  slow = 0,
  unavailable = 0;
const ink = '#24202a',
  cream = '#fff1ca',
  red = '#cf4732',
  teal = '#116867',
  gold = '#ffbd39';
const rect = (x, y, a, b, r, col, line = 0) => {
  c.beginPath();
  c.roundRect(x, y, a, b, r);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = ink;
    c.stroke();
  }
};
function text(v, x, y, size, color = cream, max = 1000, stroke = 0) {
  c.font = '900 ' + size + 'px "Trebuchet MS",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = ink;
  c.lineWidth = stroke;
  if (stroke) c.strokeText(v, x, y, max);
  c.fillStyle = color;
  c.fillText(v, x, y, max);
}
function art(key, x, y, a, b, part = 0, count = 1) {
  const [file, sx, sy, sw, sh] = atlas[key],
    img = images[file];
  if (img)
    c.drawImage(
      img,
      sx + (part * sw) / count,
      sy,
      sw / count,
      sh,
      x - a / 2,
      y - b / 2,
      a,
      b,
    );
  else {
    rect(
      x - a / 2,
      y - b / 2,
      a,
      b,
      5,
      key === 'bg' ? teal : key === 'beam' ? ink : gold,
      2,
    );
    text(key[0], x, y, 16, ink);
  }
}
function button(label, x, y, a, b, fn, col = red, size = 28) {
  buttons.push({ x, y, a, b, fn });
  rect(x - a / 2, y - b / 2 + 5, a, b, b * 0.38, ink);
  rect(x - a / 2, y - b / 2, a, b, b * 0.38, col, 4);
  text(label, x, y + 1, size, col === gold ? ink : cream, a - 18);
}
function actor(a, frame) {
  const hero = a === w.p;
  const h = hero ? 76 : [78, 52, 59, 62][a.type],
    b = hero ? 64 : [69, 73, 70, 78][a.type];
  if (hero && w.immune > 0 && Math.floor(w.time * 12) % 2) c.globalAlpha = 0.55;
  c.save();
  c.translate(a.x, a.y - h / 2);
  if (a.dir < 0) c.scale(-1, 1);
  if (hero && w.flash > 0) c.rotate(-0.09);
  if (!hero && a.rail !== null && Math.floor(a.walk * 9) % 2) c.scale(-1, 1);
  if (hero && w.power && !w.low) {
    c.shadowColor = gold;
    c.shadowBlur = 15;
  }
  art((hero ? 0 : a.type + 1) + '-' + frame, 0, 0, b, h);
  c.restore();
  c.globalAlpha = 1;
}
const pier = document.createElement('canvas');
pier.width = 1280;
pier.height = 720;
let cachedStage;
function drawStage() {
  const s = w.s;
  if (cachedStage !== s) {
    cachedStage = s;
    const screen = c;
    c = pier.getContext('2d');
    art('bg', 640, 360, 1280, 720);
    rect(0, 0, 1280, 720, 0, '#0c253b88');

    s.ladders.forEach((ls, i) =>
      ls.forEach((x) =>
        art(
          'rail',
          x,
          (s.floors[i] + s.floors[i + 1]) / 2,
          55,
          (s.floors[i + 1] - s.floors[i]) * 1.18,
        ),
      ),
    );
    for (const y of s.floors)
      for (let i = 0; i < 5; i++) art('beam', 288 + i * 176, y + 10, 190, 42);
    c = screen;
  }
  c.drawImage(pier, 0, 0);
  c.save();
  if (w.shake > 0 && !w.low) c.translate(Math.sin(w.time * 155) * 4, 2);
  s.plates.forEach((x, i) => {
    art('plate', x, 666, 187, 57);
    if (i === s.priority) art('wheel', x, 695, 44, 44);
  });
  for (const f of w.food) {
    const h = f.done ? 21 : f.kind === 0 ? 37 : 26;
    const y =
      f.y -
      h / 2 +
      (f.bounce > 0 ? 5 * Math.sin(f.bounce * 35) : 0) -
      (f.done || f.fall
        ? 0
        : s.floors.length < 6 &&
            f.kind < 5 &&
            w.food[f.col * 6 + f.kind + 1].r === f.r
          ? 14
          : 0);
    if (!f.mask) {
      art('5-' + f.kind, f.x, y, C.width, h);
      continue;
    }
    for (let j = 0; j < 4; j++) {
      const down = (f.mask >> j) & 1;
      art(
        '5-' + f.kind,
        f.x + ((j - 1.5) * C.width) / 4,
        y + down * 6,
        C.width / 4 + 0.55,
        h - down * 4,
        j,
        4,
      );
    }
  }
  if (w.bonus)
    art(
      ['anchor', 'pipe', 'can', 'bag'][w.bonus.type],
      w.bonus.x,
      w.bonus.y - 35,
      52,
      59,
    );
  for (const a of w.foes)
    if (a.dead <= 0) actor(a, a.rail !== null ? 3 : Math.floor(a.walk * 8) % 3);
  actor(
    w.p,
    w.mode === 'clear'
      ? 5
      : w.flash > 0
        ? 6
        : w.flex > 0
          ? 4
          : w.p.rail !== null
            ? [3, 9, 7, 9][Math.floor(w.p.walk * 9) % 4]
            : w.p.moving
              ? [1, 8, 2, 8][Math.floor(w.p.walk * 11) % 4]
              : 0,
  );
  for (const e of w.effects)
    if (e.life > 0) {
      if (e.text) text(e.text, e.x, e.y, 20, gold, 160, 4);
      else if (e.type >= 0)
        art(
          e.type + 1 + '-' + e.frame,
          e.x,
          e.y - 30,
          82,
          e.frame === 4 ? 32 : 70,
        );
      else rect(e.x, e.y, 6, 6, 3, gold);
    }
  c.restore();
  if (w.flash > 0) rect(0, 0, 1280, 720, 0, '#ff434364');
  rect(0, 0, 1280, 54, 0, '#14272e');
  text('♥ ' + w.lives, 94, 27, 31, '#ff8264');
  text(t(1) + ' ' + w.n, 300, 28, 26);
  text('🍔  ' + w.served + '/4', 550, 28, 27, gold);
  text(t(8) + '  ' + w.best, 816, 28, 23, cream, 230);
  text(String(w.score).padStart(7, '0'), 1150, 28, 31, gold);
  if (w.mode === 'play') button('II', 56, 104, 70, 66, pause, teal);
  if (w.mode !== 'menu') {
    for (const [x, y, l] of [
      [107, 432, '▲'],
      [107, 602, '▼'],
      [54, 517, '◀'],
      [162, 517, '▶'],
    ]) {
      rect(x - 45, y - 40, 90, 80, 23, '#112330cf', 3);
      c.save();
      c.translate(x, y);
      c.rotate((['▲', '▶', '▼', '◀'].indexOf(l) * Math.PI) / 2);
      c.beginPath();
      c.moveTo(0, -20);
      c.lineTo(21, 12);
      c.lineTo(-21, 12);
      c.fillStyle = cream;
      c.fill();
      c.restore();
    }
    const col = w.power ? gold : teal;
    button('', 1174, 519, 183, 178, () => w.spinach(), col);
    art('can', 1174, 487, 68, 81);
    text(t(9), 1174, 547, 22, cream, 159, 4);
    text(
      w.power ? w.power.toFixed(1) : '× ' + w.cans,
      1174,
      578,
      25,
      cream,
      150,
      4,
    );
  }
}
function paint() {
  buttons = [];
  if (w.mode === 'menu') {
    art('cover', 640, 360, 1280, 720);
    if (!images.cover) text(gameTitle, 899, 192, 64, gold, 552, 10);
    text('★   ' + t(8) + '   ' + w.best + '   ★', 899, 328, 28, cream, 450, 6);
    button(t(0), 899, 435, 360, 95, () => w.start(), red, 47);
    button(t(10), 899, 555, 296, 68, () => (popup = true), teal);
    text('v' + C.surum, 1208, 691, 18, cream, 110, 4);
  } else drawStage();
  if (['menu', 'play'].includes(w.mode)) {
    button(
      ['♫', '♪ ×', '×'][audio.mode],
      w.mode === 'menu' ? 1138 : 145,
      w.mode === 'menu' ? 54 : 104,
      69,
      63,
      () => audio.cycle(),
      teal,
    );
    if (!native)
      button('⛶', 1222, w.mode === 'menu' ? 54 : 104, 70, 63, full, teal, 38);
  }
  if (!popup && !['menu', 'play'].includes(w.mode)) {
    buttons = [];
    rect(0, 0, 1280, 720, 0, '#0e1c2c88');
    rect(390, 149, 500, 423, 37, cream, 7);
    text(
      { intro: t(1) + ' ' + w.n, paused: t(2), over: t(5), clear: t(7) }[
        w.mode
      ],
      640,
      219,
      48,
      ink,
      449,
    );
    if (w.mode === 'intro') {
      art('wheel', 537, 266, 41, 41);
      text('+' + C.tip, 650, 268, 30, teal);
      button(t(0) + '  ▶', 640, 354, 317, 85, () => (w.mode = 'play'), red, 36);
      button('▶  +1 ' + t(9), 640, 473, 316, 67, () => reward(false), teal);
    } else if (w.mode === 'clear') {
      art('0-5', 640, 382 + 10 * Math.sin(performance.now() / 110), 204, 234);
      text('★  ' + w.score + '  ★', 640, 532, 32, red);
    } else {
      const over = w.mode === 'over';
      if (over && !w.used)
        button('▶  ' + t(6), 640, 306, 345, 66, () => reward(true), teal);
      button(over ? t(11) : t(3), 640, 399, 345, 72, () =>
        over ? w.start() : pause(),
      );
      button(t(4), 640, 494, 295, 60, () => (w.mode = 'menu'), teal);
    }
  }
  if (popup) {
    buttons = [];
    rect(0, 0, 1280, 720, 0, '#101c2ec9');
    rect(130, 85, 1020, 550, 34, cream, 6);
    text(t(10), 640, 156, 42, ink);
    button('×', 1090, 144, 62, 60, () => (popup = false));
    LANGUAGES.forEach(({ name, code }, i) =>
      button(
        name,
        291 + (i % 4) * 232,
        251 + Math.floor(i / 4) * 99,
        211,
        74,
        () => {
          select(code);
          popup = false;
        },
        teal,
        24,
      ),
    );
  }
  if (unavailable > performance.now())
    text('⚠ AdMob', 640, 610, 26, cream, 230, 4);
}
async function reward(cont) {
  busy = true;
  const ok = await (cont ? ads.showRewarded() : ads.showRewardedInterstitial());
  if (ok) {
    if (cont) {
      w.used = true;
      w.lives = 1;
      w.immune = C.immune;
    } else w.cans++;
    w.mode = 'play';
  } else unavailable = performance.now() + 2000;
  busy = false;
}
async function full() {
  if (native) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');
    }
  } catch {}
}
function pause() {
  keys.clear();
  pads.clear();
  if (w.mode === 'play') w.mode = 'paused';
  else if (w.mode === 'paused') w.mode = 'play';
}
window.harborBack = () => {
  if (busy) return true;
  if (popup) popup = false;
  else if (w.mode === 'menu') return false;
  else if (w.mode === 'over' || w.mode === 'intro') w.mode = 'menu';
  else pause();
  return true;
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (w.mode === 'play' || w.mode === 'intro') {
      w.mode = 'paused';
      pads.clear();
      keys.clear();
    }
    audio.ctx?.suspend();
  } else if (!busy) audio.ctx?.resume();
});
window.onkeydown = (e) => {
  if (e.repeat || busy) return;
  audio.init();
  keys.add(e.code);
  if (e.code === 'KeyO') full();
  if (e.code === 'KeyP' || e.code === 'Escape') window.harborBack();
  if (['Space', 'KeyJ'].includes(e.code)) w.spinach();
  if (e.code === 'Enter' && !popup) {
    if (w.mode === 'menu') w.start();
    else if (w.mode === 'intro') w.mode = 'play';
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  pads.clear();
};
function pointer(e) {
  if (busy) return;
  const r = canvas.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 1280) / r.width,
    y = ((e.clientY - r.top) * 720) / r.height;
  if (e.type === 'pointerdown') {
    audio.init();
    canvas.setPointerCapture(e.pointerId);
    const b = buttons.find(
      (b) => Math.abs(b.x - x) < b.a / 2 && Math.abs(b.y - y) < b.b / 2,
    );
    if (b) {
      audio.play('click');
      b.fn();
      return;
    }
    if (x > 225 || y < 364 || w.mode !== 'play') return;
  } else if (!pads.has(e.pointerId)) return;
  const u = x - 107,
    v = y - 517;
  pads.set(
    e.pointerId,
    Math.abs(v) > Math.abs(u) ? [0, Math.sign(v)] : [Math.sign(u), 0],
  );
}
const key = (a, b) => Number(keys.has(a) || keys.has(b));
function tick() {
  if (busy || document.hidden) return;
  if (w.mode === 'clear' && w.timer <= 0) {
    busy = true;
    ads.maybeInterstitial().finally(() => {
      w.stage(w.n + 1);
      busy = false;
    });
    return;
  }
  const pad = pads.values().next().value;
  w.step(
    ...(pad || [
      key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA'),
      key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW'),
    ]),
  );
}
class Harbor extends Phaser.Scene {
  create() {
    canvas = this.game.canvas;
    canvas.onpointerdown = canvas.onpointermove = pointer;
    canvas.onpointerup = canvas.onpointercancel = (e) =>
      pads.delete(e.pointerId);
    this.surface = this.textures.createCanvas('harbor', 1280, 720);
    c = this.surface.context;
    this.add.image(0, 0, 'harbor').setOrigin(0);
    paint();
    document.querySelector('#load').remove();
    ads.init(audio);
  }
  update(time, delta) {
    acc += Math.min(120, delta);
    while (acc >= 1000 / C.fps) {
      tick();
      acc -= 1000 / C.fps;
    }
    slow = Math.max(0, slow + (delta > 1000 / C.lowFPS ? 1 : -1));
    if (slow > 70 && !w.low) {
      w.low = true;
      c.imageSmoothingQuality = 'low';
      c.imageSmoothingEnabled = false;
    }
    paint();
  }
}
let loaded = 0;
await Promise.all(
  ['cover', 'hero', 'dock', 'cast'].map(async (name) => {
    const img = new Image();
    img.src = 'assets/' + name + '.webp';
    try {
      await img.decode();
      images[name] = img;
    } catch {}
    document.querySelector('#color').style.clipPath =
      'inset(0 ' + (100 - ++loaded * 25) + '% 0 0)';
  }),
);
await new Promise((resolve) => setTimeout(resolve, 120));
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 1280,
  height: 720,
  scene: Harbor,
  banner: false,
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE },
});
