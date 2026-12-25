import { C, enemies, layout } from './config.js';
import { audio } from './audio.js';
import { read, save } from './save.js';
const dt = 1 / C.fps,
  abs = Math.abs;
const actor = (x, r, stage, type = -1) => ({
  x,
  r,
  y: stage.floors[r],
  type,
  dir: 1,
  rail: null,
  dead: 0,
  target: null,
  ride: null,
  moving: false,
  walk: 0,
});
// Shortest remaining horizontal distance through each successive ladder bank.
function route(s, r, x, to, goal) {
  if (r === to) return abs(x - goal);
  const d = Math.sign(to - r);
  return Math.min(
    ...s.ladders[Math.min(r, r + d)].map(
      (l) => abs(l - x) + route(s, r + d, l, to, goal),
    ),
  );
}
function move(a, s, dx, dy, speed, climb, chosen) {
  if (a.rail !== null) {
    const to = dy < 0 ? a.rail : a.rail + 1;
    if (!dy) return;
    a.dy = dy;
    a.y += dy * climb * dt;
    if ((a.y - s.floors[to]) * dy >= 0) {
      a.r = to;
      a.y = s.floors[to];
      a.rail = null;
    }
    a.walk += dt;
    return;
  }
  if (dy) {
    const row = Math.min(a.r, a.r + dy),
      x = chosen ?? s.ladders[row]?.find((x) => abs(x - a.x) < C.assist);
    if (x !== undefined && abs(x - a.x) < (chosen == null ? C.assist : 5)) {
      a.x = x;
      a.rail = row;
      a.dy = dy;
      return;
    }
  }
  if (dx) {
    a.dir = dx;
    a.x = Math.max(216, Math.min(1064, a.x + dx * speed * dt));
    a.walk += dt;
  }
}
export class World {
  constructor() {
    this.best = +read('best', 0);
    this.mode = 'menu';
    this.effects = Array.from({ length: 80 }, () => ({ life: 0 }));
    this.cursor = 0;
  }
  start() {
    this.score = 0;
    this.next = C.extra;
    this.lives = C.lives;
    this.used = false;
    this.stage(1);
  }
  stage(n) {
    const s = (this.s = { ...layout(n) });
    Object.assign(this, {
      n,
      time: 0,
      mode: 'intro',
      timer: C.intro,
      cans: C.cans,
      power: 0,
      immune: C.immune,
      flex: 0,
      shake: 0,
      flash: 0,
      bonus: null,
      buffer: 0,
      served: 0,
    });
    this.effects.forEach((e) => (e.life = 0));
    this.p = actor(640, s.floors.length - 1, s);
    this.foes = s.set.map((type, i) =>
      actor(i % 2 ? 1060 : 220, Math.floor(i / 2) % s.floors.length, s, type),
    );
    this.food = s.columns.flatMap((x, col) =>
      Array.from({ length: 6 }, (_, kind) => {
        const r = Math.floor((kind * (s.floors.length - 1)) / 5);
        return {
          x,
          col,
          kind,
          r,
          y: s.floors[r],
          mask: 0,
          fall: 0,
          done: false,
          bounce: 0,
        };
      }),
    );
    this.stacks = [0, 0, 0, 0];
  }
  fx(x, y, text = '', type = -1, frame = 0, vx = 0, vy = -65) {
    const e = this.effects[this.cursor++ % this.effects.length];
    Object.assign(e, {
      x,
      y,
      text,
      type,
      frame,
      vx,
      vy,
      life: text ? 0.82 : 0.52,
    });
  }
  points(v, x, y) {
    this.score += v;
    this.fx(x, y - 42, '+' + v);
    while (this.score >= this.next) {
      this.lives++;
      this.next += C.extra;
      this.fx(640, 190, '♥ +1');
    }
    if (this.score > this.best) {
      this.best = this.score;
      save('best', this.best);
    }
  }
  spinach() {
    if (this.mode !== 'play' || !this.cans || this.power) return;
    this.cans--;
    this.power = C.power;
    this.flex = C.flex;
    audio.play('shield');
  }
  kill(a, punch = false) {
    a.dead = C.respawn;
    a.ride = null;
    this.points(enemies[a.type].points, a.x, a.y);
    this.fx(
      a.x,
      a.y,
      '',
      a.type,
      punch ? 5 : 4,
      punch ? Math.sign(a.x - this.p.x || 1) * 1300 : 0,
      punch ? -500 : 0,
    );
    audio.play('squash');
  }
  drop(f, depth = 1, chain = false) {
    if (f.done || f.fall) return;
    let count = 0;
    for (const a of this.foes)
      if (
        !a.dead &&
        !a.ride &&
        a.rail === null &&
        a.r === f.r &&
        abs(a.x - f.x) < C.width / 2
      ) {
        a.ride = f;
        count++;
      }
    f.fall = depth + count;
    f.mask = 0;
    this.points(C.drop + C.rider * count * count, f.x, f.y);
    if (chain) this.shake = 0.12;
    audio.play('pop');
  }
  descend(f) {
    const s = this.s,
      plate = f.r + 1 === s.floors.length;
    const target = plate ? 660 - this.stacks[f.col] * 12 : s.floors[f.r + 1];
    const prev = f.y;
    f.y = Math.min(target, f.y + C.fall * dt);
    for (const a of this.foes) {
      if (a.ride === f) a.y = f.y;
      else if (
        !a.dead &&
        !a.ride &&
        abs(a.x - f.x) < C.width / 2 &&
        a.y > prev &&
        a.y <= f.y
      )
        this.kill(a);
    }
    if (f.y < target) return;
    f.bounce = 0.18;
    for (let i = 0; i < (this.low ? 2 : 7); i++)
      this.fx(
        f.x,
        f.y,
        '',
        -1,
        0,
        Math.random() * 260 - 130,
        -Math.random() * 210,
      );
    if (plate) {
      f.done = true;
      f.fall = 0;
      if (++this.stacks[f.col] === 6) {
        this.points(C.plate + (f.col === s.priority ? C.tip : 0), f.x, 555);
        this.served++;
        for (let j = 1; j <= 4; j++)
          if (this.stacks[(f.col + j) % 4] < 6) {
            s.priority = (f.col + j) % 4;
            break;
          }
      }
    } else {
      f.r++;
      f.fall--;
      for (const b of this.food)
        if (b !== f && b.col === f.col && !b.done && b.r === f.r && !b.fall)
          this.drop(b, 1, true);
    }
    if (!f.fall) for (const a of this.foes) if (a.ride === f) this.kill(a);
  }
  chase(a, i) {
    const p = this.p,
      s = this.s,
      e = enemies[a.type],
      scale = Math.min(C.cap, 1 + (this.n - 1) * C.growth);
    if (a.dead) {
      a.dead -= dt;
      if (a.dead <= 0)
        Object.assign(
          a,
          actor(p.x < 640 ? 1060 : 220, i % s.floors.length, s, a.type),
        );
      return;
    }
    if (a.ride) return;
    const speed =
      e.speed *
      scale *
      (e.ai === 'burst' ? 1 + 0.77 * Math.sin(this.time * 5 + i) : 1);
    if (e.ai === 'fly') {
      const angle = Math.atan2(
        p.y - a.y + 42 * Math.sin(this.time * 3),
        p.x - a.x,
      );
      a.x += Math.cos(angle) * speed * dt;
      a.y += Math.sin(angle) * speed * dt;
      a.dir = Math.sign(Math.cos(angle));
      a.walk += dt;
      a.r = -1;
      return;
    }
    if (a.rail !== null) {
      move(a, s, 0, a.dy, speed, e.climb * scale);
      a.target = null;
      return;
    }
    const dy = Math.sign(p.r - a.r);
    if (!dy) {
      a.target = null;
      move(a, s, Math.sign(p.x - a.x), 0, speed, e.climb);
      return;
    }
    if (a.target == null || a.goal !== p.r) {
      const choices = s.ladders[Math.min(a.r, a.r + dy)];
      let min = Infinity;
      a.goal = p.r;
      for (const x of choices) {
        const cost =
          abs(x - a.x) +
          route(s, a.r + dy, x, p.r, p.x + (e.ai === 'cut' ? p.dir * 145 : 0)) +
          Math.random() * 85;
        if (cost < min) {
          a.target = x;
          min = cost;
        }
      }
    }
    move(a, s, Math.sign(a.target - a.x), dy, speed, e.climb * scale, a.target);
  }
  step(dx, dy) {
    if (this.mode === 'intro') {
      if ((this.timer -= dt) <= 0) this.mode = 'play';
      return;
    }
    if (this.mode === 'clear') {
      this.timer -= dt;
      return;
    }
    if (this.mode !== 'play') return;
    this.time += dt;
    this.immune -= dt;
    this.power = Math.max(0, this.power - dt);
    this.flex -= dt;
    this.shake -= dt;
    this.flash -= dt;
    const p = this.p,
      s = this.s;
    if (dy) {
      this.buffer = C.buffer;
      this.turn = dy;
    } else this.buffer -= dt;
    p.moving = !!(dx || dy);
    if (this.flex <= 0)
      move(
        p,
        s,
        dx,
        dy || (this.buffer > 0 ? this.turn : 0),
        C.speed * (this.power ? C.boost : 1),
        C.climb,
      );
    if (p.rail !== null) {
      this.buffer = 0;
      if (!dy && dx) move(p, s, 0, p.dy, C.speed, C.climb);
    }
    for (const e of this.effects)
      if (e.life > 0) {
        e.life -= dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (!e.text) e.vy += 580 * dt;
      }
    for (let i = this.food.length - 1; i >= 0; i--) {
      const f = this.food[i];
      f.bounce -= dt;
      if (f.done) continue;
      if (f.fall) {
        this.descend(f);
        continue;
      }
      if (p.rail !== null || p.r !== f.r || abs(p.x - f.x) >= C.width / 2)
        continue;
      const bit = 1 << Math.floor(((p.x - f.x + C.width / 2) * 4) / C.width);
      if (!(f.mask & bit)) {
        f.mask |= bit;
        this.points(C.segment, f.x, f.y);
        if (f.mask === 15) this.drop(f);
      }
    }
    if (this.served === 4) {
      this.mode = 'clear';
      this.timer = C.clear;
      audio.play('clear');
      return;
    }
    if (this.time % C.bonusEvery < dt)
      this.bonus = {
        x: 640,
        y: s.floors[Math.floor(s.floors.length / 2)],
        type: Math.floor(Math.random() * 4),
        life: C.bonusTime,
      };
    const b = this.bonus;
    if (b && (b.life -= dt) <= 0) this.bonus = null;
    if (b && abs(b.x - p.x) < 35 && abs(b.y - p.y) < 34) {
      if (b.type === 2) this.cans++;
      else this.points(C.bonus[b.type], b.x, b.y);
      audio.play('pickup');
      this.bonus = null;
    }
    for (const [i, a] of this.foes.entries()) {
      this.chase(a, i);
      if (
        a.dead ||
        a.ride ||
        abs(a.x - p.x) > C.hitX ||
        abs(a.y - p.y) > C.hitY
      )
        continue;
      if (this.power) this.kill(a, true);
      else if (this.immune <= 0) {
        audio.play('die');
        this.flash = 0.22;
        this.immune = C.immune;
        if (--this.lives === 0) this.mode = 'over';
        Object.assign(p, actor(640, s.floors.length - 1, s));
        break;
      }
    }
  }
}
