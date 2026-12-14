import Phaser from "phaser";
import "@fontsource/lilita-one/latin-400.css";
import "./style.css";
import { cover, sky, drawRide } from "./art";
import { levels, regions } from "./courses";
import { Ride, dt } from "./ride";
import { save, write, complete } from "./save";
import { unlock, sound, setAudioScene } from "./audio";

const ui = document.querySelector<HTMLElement>("#ui")!;
const icons: Record<string, string> = {
  Music:
    "M10 17V6l10-2v11M10 8l10-2 M10 17a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0",
  Sound: "M3 9H7L13 4V20L7 15H3Z M17 9Q20 12 17 15 M20 6Q25 12 20 18",
  Fullscreen: "M4 9V4H9 M15 4H20V9 M20 15V20H15 M9 20H4V15",
  Play: "M5 2L21 12L5 22Z",
  Back: "M11 3L2 12L11 21V15H22V9H11Z",
  Pause: "M5 4H9V20H5ZM15 4H19V20H15Z",
  Lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10",
  Jump: "M2 17L12 5L22 17H16L12 12L8 17Z",
  Ride: "M1 4L8 12L1 20H7L14 12L7 4ZM11 4L18 12L11 20H17L24 12L17 4Z",
  Check: "M3 11L9 17L21 5L9 21Z",
  Settings: "M3 7H21 M3 17H21 M7 4H11V10H7Z M14 14H18V20H14Z",
};
function icon(name: string) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}" fill="${["Music", "Sound", "Fullscreen", "Settings"].includes(name) ? "none" : "currentColor"}"/></svg>`;
}
function button(name: string, body = name, cls = "") {
  return `<button aria-label="${name}" data-action="${name}" class="${cls}">${body}</button>`;
}
const round = (name: string, cls = "") =>
  button(name, icon(name), "round " + cls);
function audioButtons() {
  return (
    round("Music", save.music ? "" : "off") +
    round("Sound", save.sound ? "" : "off")
  );
}
const back = '<div class="back">' + round("Back") + "</div>";
const title = (s: string) => '<div class="title">' + s + "</div>";
const row = (s: string) => '<div class="row">' + s + "</div>";
const primary = (s: string) => button(s, s, "primary");
let terrain = 0,
  id = 0,
  ride: Ride,
  scene: Phaser.Scenes.ScenePlugin,
  screen = "",
  previous = "MainMenu",
  clock = 0;
let texture: Phaser.Textures.CanvasTexture;
const scale = Math.min(
  matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5,
  Math.max(
    1,
    Math.ceil((Math.max(innerWidth, innerHeight) * devicePixelRatio) / 960),
  ),
);
function paint(fn: (c: CanvasRenderingContext2D) => void) {
  const c = texture.context;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  fn(c);
  texture.refresh();
}
const held = new Set<string>();
let jump = false;
function clear() {
  held.clear();
  jump = false;
  ui.querySelectorAll(".held").forEach((el) => el.classList.remove("held"));
}
function go(name: string) {
  if (!screen) return;
  clear();
  screen = "";
  scene.start(name);
}
function start(n = id) {
  id = n;
  terrain = Math.floor(id / 30);
  ride = new Ride(levels[id]);
  clock = 0;
  go("Gameplay");
}
class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }
  create() {
    this.scene.start("Preload");
  }
}
class PreloadScene extends Phaser.Scene {
  constructor() {
    super("Preload");
  }
  create() {
    texture = this.textures.createCanvas("stage", 960 * scale, 540 * scale)!;
    this.scene.start("MainMenu");
  }
}
class Screen extends Phaser.Scene {
  constructor(name: string) {
    super(name);
  }
  create() {
    scene = this.scene;
    screen = this.scene.key;
    setAudioScene(screen);
    if (screen === "GameOver") sound("lost");
    this.add.image(0, 0, "stage").setOrigin(0);
    ui.innerHTML = this.content();
    this.ready();
  }
  content() {
    return "";
  }
  ready() {}
}
class MainMenuScene extends Screen {
  constructor() {
    super("MainMenu");
  }
  content() {
    paint(cover);
    return `<div class="tools">${audioButtons()}${round("Settings")}${document.fullscreenEnabled ? round("Fullscreen") : ""}</div>
 <div class="logo">BMX<span>RUSH</span></div>${button("Play", icon("Play") + "PLAY", "primary play")}`;
  }
}
class TerrainSelectScene extends Screen {
  constructor() {
    super("TerrainSelect");
  }
  content() {
    paint((c) => sky(c, 0));
    return (
      back +
      title("Choose terrain") +
      '<div class="tracks">' +
      regions
        .map((name, i) =>
          button(
            name,
            `<canvas width="960" height="540"></canvas><small>${Math.min(30, Math.max(0, save.results.length - 30 * i))} / 30</small><span>${name}</span>`,
            "track",
          ),
        )
        .join("") +
      "</div>"
    );
  }
  ready() {
    ui.querySelectorAll("canvas").forEach((el, i) =>
      sky(el.getContext("2d")!, i),
    );
  }
}
class LevelSelectScene extends Screen {
  constructor() {
    super("LevelSelect");
  }
  content() {
    paint((c) => sky(c, terrain));
    return (
      back +
      title(regions[terrain]) +
      '<div class="grid">' +
      levels
        .slice(terrain * 30, terrain * 30 + 30)
        .map((l) => {
          const locked = l.id > save.results.length,
            done = !!save.results[l.id];
          return `<button aria-label="Level ${l.id + 1}" data-action="Level ${l.id + 1}" class="${done ? "done" : ""}" ${locked ? "disabled" : ""}>${l.id + 1}${locked ? icon("Lock") : done ? icon("Check") : ""}</button>`;
        })
        .join("") +
      "</div>"
    );
  }
}
function dialog(name: string, inner: string) {
  return '<div class="dialog">' + title(name) + inner + "</div>";
}
class SettingsScene extends Screen {
  constructor() {
    super("Settings");
  }
  content() {
    return dialog(
      "Settings",
      row(audioButtons()) + row(button("Reset progress") + button("Back")),
    );
  }
}
class PauseScene extends Screen {
  constructor() {
    super("Pause");
  }
  content() {
    return dialog(
      "Paused",
      row(audioButtons()) +
        row(primary("Resume")) +
        row(button("Restart") + button("Levels")),
    );
  }
}
class LevelCompleteScene extends Screen {
  constructor() {
    super("LevelComplete");
  }
  content() {
    return dialog(
      id === 89 ? "Campaign complete!" : "Trail cleared!",
      `<div>Score ${ride.score} &nbsp; Best ${save.results[id].score}</div><div>Pickups ${ride.taken.size} / ${ride.level.items.length}</div>` +
        row(
          button("Levels") + button("Retry") + (id < 89 ? primary("Next") : ""),
        ),
    );
  }
}
class GameOverScene extends Screen {
  constructor() {
    super("GameOver");
  }
  content() {
    return dialog(
      "Game over",
      "Score " + ride.score + row(button("Levels") + primary("Retry")),
    );
  }
}
class GameplayScene extends Screen {
  constructor() {
    super("Gameplay");
  }
  content() {
    return `<div class="hud"></div><div class="pause">${round("Pause")}</div>
 ${button("Jump", icon("Jump") + "JUMP", "control jump")}${button("Ride", icon("Ride") + "RIDE", "control go")}<div class="call"></div>`;
  }
  ready() {
    this.renderRide();
  }
  renderRide() {
    paint((c) => drawRide(c, ride));
    const hud = ui.querySelector(".hud")!,
      call = ui.querySelector(".call")!;
    const val = [ride.lives, ride.score, ride.taken.size].join();
    if (hud.getAttribute("data-value") !== val) {
      hud.setAttribute("data-value", val);
      hud.innerHTML = `<span>LV ${id + 1}</span><span>Score <b>${ride.score}</b></span><span><b>★</b> ${ride.taken.size}/${ride.level.items.length}</span><em>♥ × ${ride.lives}</em>`;
    }
    const msg = ride.crash
      ? "Ouch!"
      : ride.trick
        ? ride.trick < 0.32
          ? "Superman!"
          : "No footer!"
        : ride.x < 350 && id === 0
          ? matchMedia("(pointer: coarse)").matches
            ? "Hold RIDE • Tap JUMP"
            : "Hold → or D to ride • Space to jump"
          : id === 0 && ride.x < 900
            ? "Tap jump again in the air for a trick"
            : "";
    if (call.textContent !== msg) call.textContent = msg;
  }
  update(_: number, delta: number) {
    if (screen !== "Gameplay") return;
    if (document.hidden) return suspend();
    clock += Math.min(0.1, delta / 1000);
    while (clock >= dt && ride.status === "play") {
      const spin = ride.spin;
      ride.step((held.size ? 1 : 0) + (jump ? 2 : 0));
      jump = false;
      clock -= dt;
      ride.events.forEach(sound);
      if (ride.grounded && Math.floor(spin / 4) !== Math.floor(ride.spin / 4))
        sound("chain");
    }
    this.renderRide();
    if (ride.status === "won") {
      complete(id, ride.score, ride.taken.size);
      go("LevelComplete");
    } else if (ride.status === "lost") go("GameOver");
  }
}
function action(a: string) {
  if (!screen) return;
  unlock();
  if (a === "Music" || a === "Sound") {
    const k = a === "Music" ? "music" : "sound";
    save[k] = !save[k];
    setAudioScene(screen);
    write();
    ui.querySelector('[data-action="' + a + '"]')?.classList.toggle(
      "off",
      !save[k],
    );
  }
  sound("button");
  if (a === "Fullscreen") {
    void (
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
    ).catch(() => {});
    return;
  }
  if (a === "Play") go("TerrainSelect");
  if (a === "Settings") {
    previous = screen;
    go("Settings");
  }
  if (a === "Back")
    go(
      screen === "Settings"
        ? previous
        : screen === "LevelSelect"
          ? "TerrainSelect"
          : "MainMenu",
    );
  if (
    a === "Reset progress" &&
    confirm("Clear all level scores and unlocks?")
  ) {
    save.results = [];
    write();
    go("MainMenu");
  }
  if (regions.includes(a)) {
    terrain = regions.indexOf(a);
    go("LevelSelect");
  }
  if (a.startsWith("Level ")) start(Number(a.slice(6)) - 1);
  if (a === "Pause") go("Pause");
  if (a === "Resume") go("Gameplay");
  if (a === "Levels") go("LevelSelect");
  if (a === "Retry" || a === "Restart") start();
  if (a === "Next") start(id + 1);
}
const target = (e: Event) => (e.target as Element).closest("button");
ui.addEventListener("click", (e) => {
  const a = target(e)?.dataset.action;
  if (a && !["Ride", "Jump"].includes(a)) action(a);
});
ui.addEventListener("pointerdown", (e) => {
  const b = target(e);
  if (!b?.classList.contains("control")) return;
  unlock();
  b.setPointerCapture(e.pointerId);
  b.classList.add("held");
  if (b.dataset.action === "Jump") jump = true;
  else held.add(String(e.pointerId));
});
for (const event of [
  "pointerup",
  "pointercancel",
  "lostpointercapture",
] as const)
  ui.addEventListener(event, (e) => {
    held.delete(String(e.pointerId));
    target(e)?.classList.remove("held");
  });
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (
    e.code === "Escape" &&
    ["Gameplay", "Pause"].includes(screen) &&
    !e.repeat
  )
    action(screen === "Pause" ? "Resume" : "Pause");
  if (screen !== "Gameplay") return;
  if (["ArrowRight", "KeyD", "Space", "ArrowUp", "KeyR"].includes(e.code)) {
    e.preventDefault();
    if (e.repeat) return;
    unlock();
    if (e.code === "KeyR") start();
    else if (["Space", "ArrowUp"].includes(e.code)) jump = true;
    else held.add(e.code);
  }
});
window.addEventListener("keyup", (e) => held.delete(e.code));
function suspend() {
  clear();
  if (screen === "Gameplay") go("Pause");
}
window.addEventListener("blur", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
new Phaser.Game({
  type: Phaser.AUTO,
  width: 960 * scale,
  height: 540 * scale,
  parent: "game",
  backgroundColor: "#142039",
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  banner: false,
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    TerrainSelectScene,
    LevelSelectScene,
    GameplayScene,
    PauseScene,
    LevelCompleteScene,
    GameOverScene,
    SettingsScene,
  ],
});
if (import.meta.env.DEV)
  Object.defineProperty(window, "testRide", { get: () => ride });
