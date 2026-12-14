import { save } from "./save";
let ctx: AudioContext | undefined,
  beat = 0;
function tone(
  hz: number,
  duration: number,
  volume: number,
  delay = 0,
  type: OscillatorType = "triangle",
) {
  if (!ctx || ctx.state !== "running") return;
  const start = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.value = hz;
  g.gain.setValueAtTime(volume, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  o.connect(g).connect(ctx.destination);
  o.start(start);
  o.stop(start + duration);
}
export function unlock() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    const melody = [
      659, 0, 784, 880, 0, 784, 659, 587, 523, 0, 659, 784, 0, 659, 587, 0, 440,
      523, 659, 0, 880, 784, 659, 0, 587, 0, 494, 587, 784, 0, 0, 0,
    ];
    setInterval(() => {
      if (!save.music || document.hidden) return;
      if (beat % 2 === 0) tone([131, 110, 87, 98][beat >> 3], 0.29, 0.06);
      if (melody[beat]) tone(melody[beat], 0.24, 0.036);
      beat = (beat + 1) % 32;
    }, 175);
  }
  if (ctx.state === "suspended") void ctx.resume();
}
const notes: Record<string, number[]> = {
  button: [524],
  jump: [330, 494],
  star: [988],
  cup: [988, 1318],
  flag: [440, 554, 659],
  trick: [784, 1046],
  land: [659, 880],
  crash: [148, 92, 60],
  won: [523, 659, 784, 1046, 1318],
  chain: [80],
};
export function sound(name: string) {
  if (save.sound)
    notes[name]?.forEach((f, i) =>
      tone(
        f,
        name === "chain" ? 0.04 : 0.18,
        name === "chain" ? 0.017 : 0.08,
        i * 0.074,
        name === "crash" ? "sawtooth" : "triangle",
      ),
    );
}
