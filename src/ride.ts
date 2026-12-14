import type { Level, Hazard } from "./courses";
export const dt = 1 / 120;
export function moving(h: Hazard, t: number) {
  return h.kind === "m" ? Math.abs(Math.sin(t * 3)) * 38 : 0;
}
export function floor(l: Level, x: number) {
  const s = l.ground.find((s) => s.x <= x && x <= s.end);
  return s ? s.y + ((s.to - s.y) * (x - s.x)) / (s.end - s.x) : Infinity;
}
export class Ride {
  x = 145;
  y = 390;
  vx = 0;
  vy = 0;
  spin = 0;
  angle = 0;
  time = 0;
  air = 0;
  grounded = true;
  trick = 0;
  buffer = 0;
  lives = 3;
  score = 0;
  flag = 0;
  crash = 0;
  status: "play" | "won" | "lost" = "play";
  taken = new Set<number>();
  events: string[] = [];
  record: { keys: number; ticks: number }[] = [];
  lastBonusX = 0;
  constructor(public level: Level) {
    this.x = level.spawn.x;
    this.y = level.spawn.y;
  }
  step(keys: number) {
    this.events.length = 0;
    if (this.status !== "play") return;
    const last = this.record.at(-1);
    if (last?.keys === keys) last.ticks++;
    else this.record.push({ keys, ticks: 1 });
    const l = this.level,
      p = l.physics;
    this.time += dt;
    if (this.crash) {
      if (--this.crash === 0) {
        if (!this.lives) {
          this.status = "lost";
          return;
        }
        this.x = l.flags[this.flag - 1] ?? l.spawn.x;
        this.y = floor(l, this.x);
        this.vx =
          this.vy =
          this.angle =
          this.air =
          this.trick =
          this.buffer =
            0;
        this.grounded = true;
      }
      return;
    }
    const slope = (floor(l, this.x + 1) - floor(l, this.x - 1)) / 2;
    const grade = Number.isFinite(slope) ? slope : 0;
    this.vx = Math.max(
      0,
      Math.min(
        p.max,
        this.vx +
          dt *
            ((keys & 1 ? p.drive : -p.drag) * (this.grounded ? 1 : p.air) +
              (this.grounded ? grade * p.slope : 0)),
      ),
    );
    if (keys & 2) {
      if (!this.grounded && this.vy < 200 && !this.trick) {
        this.trick = this.air;
        this.events.push("trick");
      } else this.buffer = 0.1;
    }
    if (this.buffer > 0 && this.grounded) {
      this.grounded = false;
      this.vy = -p.jump;
      this.buffer = 0;
      this.events.push("jump");
    }
    this.buffer -= dt;
    this.x += this.vx * dt;
    this.spin += (this.vx * dt) / 18;
    const ground = floor(l, this.x);
    if (this.grounded && ground > this.y + 4) this.grounded = false;
    if (!this.grounded) {
      this.air += dt;
      this.vy += p.gravity * dt;
      this.y += this.vy * dt;
      this.angle = Math.max(-0.42, Math.min(0.4, this.vy * 0.00085));
      if (this.y >= ground && this.vy >= 0) {
        if (
          this.y - ground > 10 ||
          Math.abs(this.angle - Math.atan(grade)) > p.tolerance
        )
          return this.fail();
        if (this.trick && this.x >= this.lastBonusX + 120) {
          this.lastBonusX = this.x;
          this.score += 150;
          this.events.push("land");
        }
        this.grounded = true;
        this.air = this.vy = this.trick = 0;
      }
    }
    if (this.grounded) {
      this.y = ground;
      this.angle = Math.atan(grade);
    }
    if (this.y > 550) return this.fail();
    for (const h of l.hazards) {
      const bottom = h.y - moving(h, this.time);
      if (
        Math.abs(h.x - this.x) < h.w / 2 + p.radius &&
        this.y > bottom - h.h &&
        this.y - 88 < bottom
      )
        return this.fail();
    }
    for (let i = 0; i < l.items.length; i++) {
      const a = l.items[i];
      if (
        Math.abs(a.x - this.x) < 30 &&
        Math.abs(a.y - this.y + 42) < 48 &&
        !this.taken.has(i)
      ) {
        this.taken.add(i);
        this.score += a.cup ? 100 : 20;
        this.events.push(a.cup ? "cup" : "star");
      }
    }
    if (this.x >= l.flags[this.flag] && this.grounded) {
      this.flag++;
      this.events.push("flag");
    }
    if (this.x >= l.finish) {
      this.score += this.lives * 100;
      this.status = "won";
      this.events.push("won");
    }
  }
  fail() {
    this.crash = 96;
    this.lives--;
    this.events.push("crash");
  }
}
