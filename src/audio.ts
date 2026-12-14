import { save } from "./save";

// Eight swung eighth notes per bar. Zero is a rest, other values are MIDI pitches.
const phrases = [
  [76, 0, 79, 81, 0, 79, 76, 72],
  [74, 0, 0, 76, 79, 0, 74, 0],
  [72, 76, 0, 81, 0, 83, 81, 76],
  [77, 0, 76, 72, 0, 0, 69, 0],
  [76, 0, 79, 84, 0, 83, 79, 76],
  [74, 0, 71, 74, 79, 0, 0, 76],
  [77, 0, 81, 79, 0, 76, 74, 0],
  [72, 0, 0, 0, 0, 0, 67, 69],
  [72, 0, 69, 72, 76, 0, 72, 0],
  [69, 0, 72, 0, 77, 76, 72, 69],
  [67, 0, 72, 76, 0, 79, 0, 76],
  [74, 0, 0, 0, 71, 74, 79, 0],
  [81, 0, 79, 77, 0, 72, 77, 0],
  [79, 0, 76, 72, 0, 67, 72, 76],
  [74, 0, 79, 83, 0, 81, 79, 74],
  [72, 0, 0, 0, 0, 0, 0, 0],
];
const C = [48, 60, 64, 67],
  G = [43, 59, 62, 67],
  Am = [45, 60, 64, 69],
  F = [41, 60, 65, 69];
const chords = [C, G, Am, F, C, G, F, C, Am, F, C, G, F, C, G, C];
const eighth = 30 / 126;
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
let audio: ArcadeAudio | undefined;
let scene = "MainMenu";

class ArcadeAudio {
  readonly ctx = new AudioContext();
  readonly music = this.ctx.createGain();
  readonly fx = this.ctx.createGain();
  readonly noise = this.ctx.createBuffer(
    1,
    Math.ceil(this.ctx.sampleRate * 0.15),
    this.ctx.sampleRate,
  );
  private step = 0;
  private next = 0;
  private lastStar = -1;
  private streak = 0;

  constructor() {
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    for (const bus of [this.music, this.fx]) {
      bus.gain.value = 0;
      bus.connect(this.ctx.destination);
    }
    this.mix();
    this.ctx.onstatechange = () => this.schedule();
    document.addEventListener("visibilitychange", () => this.mix());
    // The audio clock determines note timing, even when frame times vary.
    window.setInterval(() => this.schedule(), 40);
  }

  mix() {
    const active = !document.hidden;
    const level =
      scene === "Pause"
        ? 0
        : scene === "Gameplay"
          ? 0.72
          : scene === "LevelComplete" || scene === "GameOver"
            ? 0.28
            : 0.9;
    const t = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(active && save.music ? level : 0, t, 0.018);
    this.fx.gain.setTargetAtTime(active && save.sound ? 1 : 0, t, 0.008);
    this.schedule();
  }

  private envelope(bus: GainNode, t: number, length: number, level: number) {
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.00001, t + length);
    gain.connect(bus);
    return gain;
  }

  private tone(
    bus: GainNode,
    t: number,
    freq: number,
    length: number,
    level: number,
    wave: OscillatorType = "sine",
    end = freq,
  ) {
    const voice = this.ctx.createOscillator();
    voice.type = wave;
    voice.frequency.setValueAtTime(freq, t);
    if (end !== freq)
      voice.frequency.exponentialRampToValueAtTime(end, t + length * 0.52);
    voice.connect(this.envelope(bus, t, length, level));
    voice.start(t);
    voice.stop(t + length);
  }

  private brush(
    bus: GainNode,
    t: number,
    length: number,
    volume: number,
    cutoff: number,
  ) {
    const source = this.ctx.createBufferSource(),
      filter = this.ctx.createBiquadFilter();
    source.buffer = this.noise;
    filter.type = "bandpass";
    filter.frequency.value = cutoff;
    source.connect(filter).connect(this.envelope(bus, t, length, volume));
    source.start(t);
    source.stop(t + length);
  }

  private schedule() {
    if (
      !save.music ||
      document.hidden ||
      scene === "Pause" ||
      this.ctx.state !== "running"
    )
      return;
    const now = this.ctx.currentTime;
    if (this.next < now) this.next = now + 0.012;
    while (this.next < now + 0.14) {
      const beat = this.step % 8,
        bar = Math.floor(this.step / 8);
      this.playBeat(bar, beat, this.next);
      this.next += eighth * (beat % 2 ? 0.9 : 1.1);
      this.step = (this.step + 1) % (phrases.length * 8);
    }
  }

  private playBeat(bar: number, beat: number, t: number) {
    const [root, ...chord] = chords[bar];
    const note = phrases[bar][beat];
    const bus = this.music;
    // A short, bright overtone gives the lead a wooden mallet attack.
    if (note) {
      this.tone(bus, t, hz(note), 0.47, 0.102);
      this.tone(bus, t, hz(note) * 3, 0.1, 0.022);
      this.tone(bus, t + 0.017, hz(note) * 1.003, 0.29, 0.025, "triangle");
    }
    if (beat === 0 || beat === 4 || beat === 6) {
      const bass = root + (beat === 4 ? 7 : beat === 6 ? 12 : 0);
      this.tone(bus, t, hz(bass), beat === 0 ? 0.58 : 0.39, 0.115, "triangle");
    }
    if (beat === 1 || beat === 5 || (beat === 7 && bar % 2 === 0))
      chord.forEach((n, i) =>
        this.tone(bus, t + i * 0.01, hz(n), 0.19, 0.048, "triangle"),
      );
    if (beat % 4 === 0) this.tone(bus, t, 146, 0.2, 0.105, "sine", 48);
    if (beat % 4 === 2) this.brush(bus, t, 0.13, 0.085, 1700);
    if (beat % 2 && scene === "Gameplay")
      this.brush(bus, t, 0.074, 0.052, 7400);
  }

  effect(name: string) {
    if (!save.sound || document.hidden) return;
    const t = this.ctx.currentTime + 0.005,
      bus = this.fx;
    const chime = (notes: number[], spacing = 0.068, volume = 0.115) => {
      notes.forEach((n, i) => {
        const start = t + i * spacing;
        this.tone(bus, start, hz(n), 0.33, volume);
        this.tone(bus, start, hz(n) * 2, 0.105, volume * 0.24);
      });
    };
    switch (name) {
      case "button":
        this.tone(bus, t, 420, 0.1, 0.11, "sine", 730);
        break;
      case "jump":
        this.tone(bus, t, 315, 0.28, 0.13, "triangle", 890);
        break;
      case "star":
        this.streak = t - this.lastStar < 0.48 ? (this.streak + 1) % 5 : 0;
        this.lastStar = t;
        chime([[79, 81, 84, 88, 91][this.streak]]);
        break;
      case "cup":
        chime([81, 88, 93]);
        break;
      case "flag":
        chime([72, 76, 79, 84], 0.085);
        break;
      case "trick":
        this.tone(bus, t, 690, 0.18, 0.1, "sine", 1350);
        this.tone(bus, t + 0.09, 1350, 0.18, 0.085, "sine", 880);
        break;
      case "land":
        chime([76, 84]);
        break;
      case "crash":
        this.brush(bus, t, 0.14, 0.16, 690);
        this.tone(bus, t, 255, 0.4, 0.16, "triangle", 74);
        this.tone(bus, t + 0.16, 160, 0.3, 0.09, "triangle", 62);
        break;
      case "won":
        chime([72, 76, 79, 84, 88, 91], 0.095);
        chime([60, 64, 67, 72], 0.158, 0.075);
        break;
      case "lost":
        chime([76, 74, 71, 67], 0.14, 0.09);
        break;
      case "chain":
        this.brush(bus, t, 0.035, 0.032, 4100);
        break;
    }
  }
}

export function setAudioScene(name: string) {
  scene = name;
  audio?.mix();
}

export function unlock() {
  if (!window.AudioContext) return;
  audio ??= new ArcadeAudio();
  if (audio.ctx.state !== "running") void audio.ctx.resume().catch(() => {});
}

export function sound(name: string) {
  audio?.effect(name);
}
