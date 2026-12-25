import { read, save } from './save.js';
export const audio = {
  mode: +read('sound', 0),
  clips: {},
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const c = (this.ctx = new AudioContext());
    for (const id of [
      'pop',
      'pickup',
      'shield',
      'click',
      'clear',
      'die',
      'squash',
    ])
      fetch('assets/sounds/' + id + '.ogg')
        .then((r) => r.arrayBuffer())
        .then((b) => c.decodeAudioData(b))
        .then((b) => (this.clips[id] = b))
        .catch(() => {});
    let beat = 0;
    this.music = c.createGain();
    this.music.connect(c.destination);
    this.music.gain.value = this.mode ? 0 : 0.055;
    setInterval(() => {
      if (c.state !== 'running' || this.mode) return;
      const step = beat++ % 32,
        root = [48, 53, 50, 55][step >> 3];
      const notes =
        step % 2
          ? [root + 7, root + 12 + (step >> 3 === 2 ? 3 : 4)]
          : [root - 12 + (step % 4 ? 7 : 0)];
      if (step % 3 !== 1)
        notes.push(root + [12, 16, 19, 21, 19, 16, 14, 7][step % 8]);
      for (const n of notes) {
        const o = c.createOscillator(),
          g = c.createGain(),
          t = c.currentTime;
        o.type = 'triangle';
        o.frequency.value = 440 * 2 ** ((n - 69) / 12);
        o.connect(g);
        g.connect(this.music);
        g.gain.setValueAtTime(0.01, t);
        g.gain.linearRampToValueAtTime(0.65, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
        o.start(t);
        o.stop(t + 0.25);
      }
    }, 210);
  },
  cycle() {
    this.mode = (this.mode + 1) % 3;
    save('sound', this.mode);
    this.music.gain.value = this.mode ? 0 : 0.055;
  },
  play(k) {
    if (this.mode === 2 || !this.clips[k]) return;
    const a = this.ctx.createBufferSource();
    a.buffer = this.clips[k];
    a.connect(this.ctx.destination);
    a.start();
  },
};
