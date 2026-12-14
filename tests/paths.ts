import { levels } from "../src/courses.ts";
import { Ride } from "../src/ride.ts";
export function solve(id: number, flag = 0) {
  const level = levels[id],
    r = new Ride(level);
  if (flag) {
    r.flag = flag;
    r.x = level.flags[flag - 1];
  }
  const jumps: number[] = [];
  for (let i = 0; i < 24000 && r.status === "play"; i++) {
    const jump =
      r.grounded && level.targets.some((x) => x - r.x <= 168 && x - r.x > 150);
    if (jump) jumps.push(i);
    r.step(jump ? 3 : 1);
    if (r.crash) throw Error("Crash " + [id, flag, r.x, r.y]);
  }
  if (r.status !== "won" || (!flag && r.taken.size !== level.items.length))
    throw Error("Incomplete " + [id, flag, r.taken.size, level.items.length]);
  return jumps;
}
