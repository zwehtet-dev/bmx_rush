import { expect, it } from "vitest";
import { levels, routes } from "../src/courses";
import { Ride, dt, floor } from "../src/ride";
import { save, complete, decode } from "../src/save";
import { solve } from "./paths";
import replays from "./replays.json";
it("validates authored routes, all prizes and checkpoint recoveries", () => {
  expect(routes.map((r) => r.split("\n").length)).toEqual([30, 30, 30]);
  expect(new Set(routes.join("\n").split("\n")).size).toBe(90);
  for (const l of levels) {
    expect(solve(l.id)).toEqual(replays[l.id]);
    l.flags.forEach((x, i) => {
      expect(floor(l, x)).toBe(390);
      solve(l.id, i + 1);
    });
  }
});
it("plays recorded input through every finish with deterministic scoring", () => {
  for (const level of levels) {
    const r = new Ride(level);
    for (let i = 0; i < 24000 && r.status === "play"; i++)
      r.step(replays[level.id].includes(i) ? 3 : 1);
    expect(r.status).toBe("won");
    expect(r.flag).toBe(level.flags.length);
    expect(r.score).toBe(
      300 + level.items.reduce((s, a) => s + (a.cup ? 100 : 20), 0),
    );
  }
});
it("accelerates, caps speed and slows", () => {
  const r = new Ride(levels[0]);
  r.step(1);
  expect(r.vx).toBeCloseTo(285 * dt);
  for (let i = 0; i < 160; i++) r.step(1);
  expect(r.vx).toBe(340);
  r.step(0);
  expect(r.vx).toBeLessThan(340);
});
it("applies gravity and banks a trick only after landing", () => {
  const r = new Ride(levels[0]);
  r.step(2);
  expect(r.vy).toBe(-531);
  r.step(2);
  expect(r.score).toBe(0);
  for (let i = 0; i < 58; i++) r.step(0);
  expect(r.y).toBeCloseTo(257.25);
  for (let i = 0; i < 62; i++) r.step(0);
  expect(r.grounded).toBe(true);
  expect(r.score).toBe(150);
});
it("crashes on a crate and respawns with score then loses on third failure", () => {
  const r = new Ride(levels[0]);
  r.flag = 1;
  r.x = r.level.flags[0];
  while (!r.crash) r.step(1);
  expect(r.lives).toBe(2);
  const score = r.score;
  while (r.crash) r.step(0);
  expect(r.x).toBe(r.level.flags[0]);
  expect(r.score).toBe(score);
  for (let i = 0; i < 2000; i++) r.step(1);
  expect(r.status).toBe("lost");
});
it("recovers, migrates, unlocks sequentially and keeps personal bests", () => {
  expect(decode("broken").results).toEqual([]);
  expect(decode('{"version":2,"results":[{"score":-3}]}').results).toEqual([]);
  expect(decode('{"version":1,"results":[100]}').results[0].score).toBe(100);
  complete(1, 20, 1);
  expect(save.results).toHaveLength(0);
  complete(0, 200, 4);
  complete(0, 100, 6);
  expect(decode(JSON.stringify(save)).results).toEqual([
    { score: 200, count: 6 },
  ]);
});
it("restores runs including coasting, buffered jumps and crashes", () => {
  const original = new Ride(levels[0]),
    copy = new Ride(levels[0]);
  for (let i = 0; i < 900; i++)
    original.step(i === 20 || i === 46 ? 3 : i < 100 ? 0 : 1);
  for (const { keys, ticks } of original.record)
    for (let i = 0; i < ticks; i++) copy.step(keys);
  expect(copy).toEqual(original);
});
