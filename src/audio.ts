import { save } from "./save";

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
  private track?: AudioBuffer;
  private player?: AudioBufferSourceNode;
  private offset = 0;
  private startedAt = 0;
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
    void this.loadTrack();
    document.addEventListener("visibilitychange", () => this.mix());
  }

  private async loadTrack() {
    // Some Web Audio implementations cannot decode Vorbis.
    for (const ext of ["ogg", "mp3"]) {
      try {
        const response = await fetch(`/assets/music/bg_music.${ext}`);
        if (!response.ok) continue;
        this.track = await this.ctx.decodeAudioData(
          await response.arrayBuffer(),
        );
        this.mix();
        return;
      } catch {
        // Keep effects and gameplay available even if both formats fail.
      }
    }
    console.warn("Background music unavailable");
  }

  mix() {
    const active = !document.hidden;
    const level =
      scene === "Pause"
        ? 0
        : scene === "Gameplay"
          ? 0.16
          : scene === "LevelComplete" || scene === "GameOver"
            ? 0.065
            : 0.21;
    const t = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(active && save.music ? level : 0, t, 0.018);
    this.fx.gain.setTargetAtTime(active && save.sound ? 1 : 0, t, 0.008);
    if (!this.track) return;
    if (active && save.music && level > 0) {
      if (this.player) return;
      const source = this.ctx.createBufferSource();
      source.buffer = this.track;
      source.loop = true;
      source.connect(this.music);
      source.start(t, this.offset);
      this.startedAt = t;
      this.player = source;
    } else if (this.player) {
      this.offset = (this.offset + t - this.startedAt) % this.track.duration;
      this.player.stop();
      this.player.disconnect();
      this.player = undefined;
    }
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
