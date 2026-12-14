import { moving, type Ride } from "./ride";
type Pen = CanvasRenderingContext2D;
const ink = "#192338",
  cream = "#fff5d6",
  gold = "#ffbd22",
  red = "#ff5232";
const palettes = [
  [
    "#45bceb",
    "#ffedb0",
    "#8eb6bd",
    "#548e96",
    "#256673",
    "#15495a",
    "#9fdb38",
    "#945038",
  ],
  [
    "#ff9857",
    "#ffdf96",
    "#ef9763",
    "#c76145",
    "#974044",
    "#642f41",
    "#ffd252",
    "#b55338",
  ],
  [
    "#8678db",
    "#ffcaca",
    "#9894d2",
    "#7474b5",
    "#445995",
    "#283560",
    "#e3ffff",
    "#6574aa",
  ],
];
function poly(c: Pen, color: string, a: number[], w = 0, edge = ink) {
  c.beginPath();
  for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  if (color) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  if (w) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
function line(c: Pen, color: string, w: number, ...points: number[]) {
  poly(c, "", points, w, color);
}
function dot(
  c: Pen,
  x: number,
  y: number,
  r: number,
  color: string,
  w = 0,
  edge = ink,
) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  if (w) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
export function star(c: Pen, x: number, y: number, r: number) {
  const a = [];
  for (let i = 0; i < 10; i++) {
    const t = (i * Math.PI) / 5,
      s = i % 2 ? r * 0.52 : r;
    a.push(x + Math.sin(t) * s, y - Math.cos(t) * s);
  }
  poly(c, "#ffcf21", a, r * 0.18, "#9d4a19");
  line(
    c,
    cream,
    r * 0.14,
    x - r * 0.5,
    y - r * 0.16,
    x - r * 0.14,
    y - r * 0.24,
    x,
    y - r * 0.59,
  );
}
function tree(
  c: Pen,
  x: number,
  y: number,
  s: number,
  color: string,
  desert: boolean,
) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (desert) {
    line(c, color, 10, 0, 0, 0, -62);
    line(c, color, 7, -15, -42, -15, -23, 0, -23, 14, -36, 14, -51);
  } else {
    c.fillStyle = color;
    c.fillRect(-3, -30, 6, 30);
    poly(
      c,
      color,
      [
        -28, -10, -13, -33, -22, -31, -9, -52, -15, -50, 0, -84, 15, -50, 9,
        -52, 22, -31, 13, -33, 28, -10,
      ],
    );
  }
  c.restore();
}
export function sky(c: Pen, t: number, cam = 0) {
  const p = palettes[t];
  c.lineJoin = c.lineCap = "round";
  const g = c.createLinearGradient(0, 0, 0, 380);
  g.addColorStop(0, p[0]);
  g.addColorStop(1, p[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, 960, 540);
  dot(c, 740, 154, 98, "#fff5bc33");
  dot(c, 740, 154, 80, "#fff6cd55");
  dot(c, 740, 154, 65, "#fffad4");
  for (let i = -1; i < 5; i++) {
    const x = i * 282 - ((cam * 0.05) % 282),
      y = 106 + 63 * Math.sin((i + Math.floor((cam * 0.05) / 282)) * 8 + 1);
    c.save();
    c.translate(x, y);
    c.fillStyle = "#fff9de";
    c.beginPath();
    c.moveTo(-98, 0);
    c.quadraticCurveTo(-83, -15, -60, -13);
    c.bezierCurveTo(-50, -36, -34, -26, -26, -29);
    c.bezierCurveTo(-12, -74, 42, -60, 47, -25);
    c.quadraticCurveTo(72, -30, 83, -9);
    c.lineTo(127, 0);
    c.fill();
    line(c, "#fff9de", 4, -55, 9, 30, 9);
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const x = 495 + i * 32,
      y = 87 - 15 * Math.sin(i * 2);
    line(c, p[4], 3, x - 8, y, x, y + 4, x + 7, y - 2);
  }
  for (let k = 0; k < 2; k++) {
    const shift = cam * (0.09 + k * 0.09);
    for (let i = Math.floor(shift / 300) - 1; i < shift / 300 + 5; i++) {
      const x = i * 300 - shift + 110 * k + 60,
        y = 191 + 70 * k + 45 * Math.sin(i * 19.9 + k);
      if (t === 1) {
        poly(c, p[2 + k], [
          x - 210,
          460,
          x - 90,
          y + 110,
          x - 64,
          y,
          x + 30,
          y,
          x + 62,
          y + 98,
          x + 210,
          460,
        ]);
        poly(c, p[3 + k], [
          x,
          y,
          x + 30,
          y,
          x + 62,
          y + 98,
          x + 210,
          460,
          x - 2,
          460,
        ]);
      } else {
        poly(c, p[2 + k], [
          x - 280,
          460,
          x - 100,
          y + 105,
          x - 82,
          y + 100,
          x,
          y,
          x + 96,
          y + 104,
          x + 112,
          y + 104,
          x + 310,
          460,
        ]);
        poly(c, k ? "#42788a55" : "#43699844", [
          x,
          y,
          x + 96,
          y + 104,
          x + 112,
          y + 104,
          x + 310,
          460,
          x + 5,
          400,
          x - 24,
          y + 85,
          x + 8,
          y + 53,
        ]);
        poly(c, k ? "#ffffff70" : "#fff9e8", [
          x - 53,
          y + 65,
          x,
          y,
          x + 61,
          y + 66,
          x + 20,
          y + 45,
          x + 16,
          y + 57,
          x - 12,
          y + 34,
        ]);
      }
    }
  }
  for (let k = 0; k < 2; k++) {
    const offset = cam * (0.29 + k * 0.24);
    for (let j = Math.floor(offset / 29) - 1; j < offset / 29 + 36; j++) {
      const x = j * 29 - offset,
        y = 363 + 64 * k + 30 * Math.sin(j * 0.35 + k);
      c.fillStyle = p[4 + k];
      const next = 363 + 64 * k + 30 * Math.sin((j + 1) * 0.35 + k);
      poly(c, p[4 + k], [x - 1, y, x + 30, next, x + 30, 540, x - 1, 540]);
      if (t === 1 && j % 3 !== 0) continue;
      tree(
        c,
        x,
        y + 18,
        0.6 + (0.35 + 0.2 * k) * (1 + Math.cos(j * 7)),
        p[4 + k],
        t === 1,
      );
    }
  }
}
function trail(
  c: Pen,
  t: number,
  x: number,
  y: number,
  end: number,
  to: number,
  platform = false,
) {
  const p = palettes[t],
    h = platform ? 29 : 360;
  poly(c, p[7], [x, y, end, to, end, to + h, x, y + h]);
  c.save();
  c.translate(x, y);
  c.transform(1, (to - y) / (end - x), 0, 1, 0, 0);
  c.beginPath();
  c.rect(0, 0, end - x, h);
  c.clip();
  if (!platform)
    for (let i = 0; i < end - x; i += 42) {
      for (let j = 0; j < 4; j++) {
        const a = i + (j % 2) * 20,
          b = 43 + j * 33 + 8 * Math.sin(i + j);
        poly(c, j % 2 ? "#37162d44" : "#ffb57255", [
          a,
          b,
          a + 8,
          b - 7,
          a + 21,
          b - 4,
          a + 16,
          b + 4,
          a + 4,
          b + 6,
        ]);
      }
    }
  c.fillStyle = "#36233966";
  c.fillRect(0, 0, end - x, 24);
  c.fillStyle = t === 2 ? "#6dc7ea" : "#528438";
  c.fillRect(0, 0, end - x, 17);
  c.fillStyle = p[6];
  c.fillRect(0, 0, end - x, 11);
  c.fillStyle = "#fff6a3";
  c.fillRect(0, 0, end - x, 4);
  c.restore();
  line(c, ink, 3, x, y, end, to);
}
export function cover(c: Pen) {
  sky(c, 0);
  for (let i = 0; i < 6; i++)
    tree(c, 10 + i * 28, 493, 2 - i * 0.2, "#103649", false);
  tree(c, 935, 387, 2.4, "#113547", false);
  tree(c, 881, 405, 1.5, "#17465a", false);
  trail(c, 0, -3, 451, 322, 503);
  trail(c, 0, 322, 503, 582, 442);
  trail(c, 0, 822, 431, 965, 369);
  for (const [x, y, s] of [
    [530, 365, 5],
    [506, 388, 3],
    [549, 404, 8],
    [575, 413, 4],
    [518, 427, 6],
  ])
    dot(c, x, y, s, "#774630", 2);
  c.save();
  c.translate(700, 352);
  c.rotate(-0.29);
  c.scale(3.1, 3.1);
  rider(c, 0.7, 0, 0.82);
  c.restore();
}
function rider(
  c: Pen,
  spin: number,
  air: number,
  stunt: number,
  split = false,
) {
  const teal = "#0cc3c2",
    fur = "#ff8324";
  for (const x of [-26, 26]) {
    c.save();
    c.translate(x, 0);
    c.rotate(spin);
    dot(c, 0, 0, 16.7, "#16233a22", 5);
    dot(c, 0, 0, 13.9, "transparent", 1.35, "#ff9f25");
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      line(c, "#293649", 0.65, 0, 0, 0, 13);
    }
    line(c, "#657388", 0.85, -14, -10, -10, -14, -5, -16);
    dot(c, 0, 0, 2.5, cream, 1.5);
    c.restore();
  }
  const frame = [-26, 0, -10, -17, 15, -19, 0, 2, -26, 0];
  line(c, ink, 5, ...frame);
  line(c, red, 2.6, ...frame);
  line(c, ink, 4, 26, 0, 12, -28, 18, -32);
  line(c, cream, 1.5, 26, 0, 12, -28, 18, -32);
  line(c, ink, 3, 0, 2, -13, -21, -18, -21, -7, -21);
  dot(c, 0, 2, 4.7, cream, 1.8);
  const lift = Math.sin(air * Math.PI) * 3 + stunt * 6;
  function leg(side: number) {
    const x =
        side * 7 * Math.cos(spin) -
        stunt * (side === 1 ? (split ? -33 : 21) : 43),
      y = 2 + side * 7 * Math.sin(spin) - stunt * (split ? 7 : 20);
    const path = [-11, -22 - lift, x + 6, y - 13, x, y];
    line(c, ink, 9, ...path);
    line(c, side === 1 ? "#485589" : "#303c64", 5, ...path);
    line(c, ink, 7, x - 1, y, x + 6, y + 1);
    line(c, cream, 4, x - 1, y, x + 6, y + 1);
  }
  leg(-1);
  poly(
    c,
    fur,
    [
      -12,
      -24 - lift,
      -32,
      -25 - lift,
      -46,
      -37 - lift,
      -44,
      -22 - lift,
      -35,
      -16 - lift,
      -19,
      -16 - lift,
    ],
    2,
  );
  poly(c, cream, [
    -44,
    -33 - lift,
    -35,
    -25 - lift,
    -39,
    -24 - lift,
    -36,
    -20 - lift,
    -43,
    -23 - lift,
  ]);
  leg(1);
  c.save();
  c.translate(0, -lift);
  poly(c, teal, [-18, -22, -12, -34, 0, -43, 10, -36, -7, -19], 2.4);
  line(c, "#007782", 2, -14, -23, -6, -29);
  poly(
    c,
    red,
    [2, -39, -22, -41, -37, -49, -33, -41, -42, -39, -24, -34, 1, -35],
    1.8,
  );
  line(c, ink, 8, 1, -35, 8, -26, 18, -32 + lift);
  line(c, teal, 4.5, 1, -35, 8, -26, 18, -32 + lift);
  dot(c, 18, -32 + lift, 4, "#344264", 1.8);
  c.translate(6, -51);
  c.rotate(0.15);
  poly(
    c,
    fur,
    [
      -17, -3, -16, -23, -5, -15, 9, -19, 17, -24, 16, -5, 23, 2, 14, 13, -1,
      14, -18, 7, -14, 5, -20, 3,
    ],
    2,
  );
  poly(c, cream, [-14, 4, -5, 3, 2, 6, 17, 0, 21, 3, 13, 12, 0, 13, -9, 9]);
  line(c, ink, 1.4, 6, 7, 10, 8, 13, 7);
  dot(c, 21, 1, 3, ink);
  c.beginPath();
  c.arc(-1, -4, 18, Math.PI, Math.PI * 2);
  c.fillStyle = teal;
  c.fill();
  c.lineWidth = 2.3;
  c.strokeStyle = ink;
  c.stroke();
  poly(c, "#fff5db", [-6, -21, -1, -21, 6, -6, 1, -6]);
  poly(c, fur, [-15, -7, -19, -23, -5, -11], 2);
  poly(c, "#913c36", [-14, -10, -16, -18, -10, -12]);
  line(c, ink, 5, -17, -5, 19, -8);
  poly(c, "#224761", [-4, -6, 18, -8, 17, -1, 13, 3, 3, 4, -3, 1], 2);
  line(c, "#64f2fa", 1.7, 2, 0, 6, -5, 10, -5);
  line(c, cream, 1, 10, -1, 13, -5);
  c.restore();
}
export function drawRide(c: Pen, r: Ride) {
  const l = r.level,
    cam = Math.max(0, Math.min(l.width - 960, r.x - 246));
  sky(c, l.terrain, cam);
  c.save();
  c.translate(-cam, 0);
  for (const s of l.ground)
    if (s.end >= cam && s.x <= cam + 960)
      trail(c, l.terrain, s.x, s.y, s.end, s.to, s.platform);
  for (const x of [...l.flags, l.finish]) {
    if (x < cam - 60 || x > cam + 960) continue;
    line(c, ink, 6, x, 390, x, 262);
    dot(c, x, 260, 6, gold, 2);
    if (x === l.finish)
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = (i + j) % 2 ? ink : cream;
          c.fillRect(x + i * 10, 266 + j * 10, 10, 10);
        }
    else poly(c, x <= r.x ? "#55de55" : red, [x, 265, x + 53, 278, x, 298], 3);
  }
  for (const h of l.hazards) {
    if (h.x < cam - 32 || h.x > cam + 992) continue;
    c.save();
    c.translate(h.x, h.y - moving(h, r.time));
    if (h.kind === "m") {
      dot(c, 0, -22, 22, red, 3);
      line(c, cream, 5, -14, -30, 0, -21, 14, -30);
    } else {
      const n = h.kind === "w" ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const y = -h.h / n;
        poly(
          c,
          "#dc783b",
          [-h.w / 2, 0, h.w / 2, 0, h.w / 2, y, -h.w / 2, y],
          4,
        );
        for (const f of [-1, 1])
          line(c, "#82392a", 7, 16 * f, -6, -16 * f, y + 6);
        line(c, "#ffbf60", 4, -19, y + 5, 19, y + 5);
        c.translate(0, y);
      }
    }
    c.restore();
  }
  l.items.forEach((a, i) => {
    if (r.taken.has(i) || a.x < cam || a.x > cam + 985) return;
    const x = a.x,
      y = a.y + Math.sin(r.time * 4 + i) * 3;
    if (!a.cup) star(c, x, y, 15);
    else {
      line(
        c,
        "#90441e",
        4,
        x - 11,
        y - 9,
        x - 18,
        y - 9,
        x - 15,
        y,
        x,
        y + 5,
        x + 15,
        y,
        x + 18,
        y - 9,
        x + 11,
        y - 9,
      );
      poly(
        c,
        gold,
        [
          x - 12,
          y - 14,
          x + 12,
          y - 14,
          x + 9,
          y,
          x + 3,
          y + 5,
          x + 3,
          y + 11,
          x + 10,
          y + 15,
          x - 10,
          y + 15,
          x - 3,
          y + 11,
          x - 3,
          y + 5,
          x - 9,
          y,
        ],
        2,
      );
      line(c, cream, 3, x - 7, y - 10, x - 5, y - 3);
    }
  });
  const fall = r.crash ? 1 - r.crash / 96 : 0;
  c.translate(r.x, r.y - 21 - 65 * Math.sin(fall * Math.PI));
  c.rotate(r.angle + fall * 5);
  c.scale(1.13, 1.13);
  rider(
    c,
    r.spin,
    r.air,
    r.trick ? Math.sin(Math.min(1, (r.air - r.trick) * 2) * Math.PI) : 0,
    r.trick >= 0.32,
  );
  c.restore();
}
