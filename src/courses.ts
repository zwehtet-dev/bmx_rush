export const regions = ["Pine Peaks", "Red Mesa", "Frost Ridge"];
// Each letter is a hand-placed course section. Spaces mark recovery flags.
export const routes = [
  `..b .b
.b. b.b
.bb .gb
.gb b.g
.bh g.b
.hb bgh
.bg h.b g
b.h gb. bb
bh. bbg hg
.hb g.g bg
gbh b.g hb
bp. bgh gb
hbp .bg ph
gbb ph. bg
bph gbh pg
bgb hpb gbg
gbp hgh bpb
hhb pgb ghp
bpw hgb pgb
wb. bpg hwp
ghw pbg wbh
pwg hpb ghw
wbh gbw pgh
bpw gwh ghp
ggw pbh wpg
pbb hwp bgw h
whg bhp wgh b
gwp hbg pwh g
phw ggb hwp w
wpg hbw pgh wg`,
  `bhg .mb gb
gm. hbp mb
mbg phm bgh
bmp gmh wbg
hgm bpm wph
wmh phg mbw
gmb whm gbp
pmb ghw mph
mbw pmp hgm
whm gbm pgw
mgg pwh mhb wg
pmw bhm gwp mg
wmp mgb hwm bp
mpg whm pgm hw
hmg pmw wmg ph
mwm bpg hmg wm
bmg mwp ghm wp
ghm wpm gmw bg
mhp mgw wmh gp
wgm hmp gmw mp
hmw mpg wmg hpm
mpm wgh mhw pgm
gmw mpw ghm mwp
wmp hmg mwg pmp
mgm pwh gmw hmw
phm wmg mpw mgp
wmh mmg hpw gmp
gmp whm pmg wmw
mwg hpm wmg mwp
mmw gpm whm pgm`,
  `hpg wmg .xb pg
gxg hwp mxh wb
xbg pwh gxm hp
wxp hmg bxw pm
pgx wmb xpg wh
mxh pgw xmg pw
hxw gxg mpx hw
xpm wgx hmx gp
wmg xph gmx wx
gxw mpw hxx mg
xmg whx pgm xwp
mpx gxw pmx hmg
wxg xpm wmx ghx
hmx pgx xmw gpm
pxw mgx hwm xpg
mxp wgx pmx wxg
xwx mgh wpx gmx
gxx mwp xgm pxw
xmw pgx mxw xhp
wmx xpg wmx pgx
hxx mpw xgm wpx mg
mxw pgx wxm gxm px
xpm wxg xmx hgw xm
wxm xpw gmx xpg wx
gxw mxp xxm wgp mx
xgx wmp mxw gxw xm
mxm gxx wxp mxg wx
xxw mgx pmx xwg mx
wmx xmg xxw pgx xmx
xmx wxg mxw xxm gxp wx`,
];
export type Segment = {
  x: number;
  y: number;
  end: number;
  to: number;
  platform: boolean;
};
export type Hazard = {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: string;
};
export type Prize = { x: number; y: number; cup: boolean };
export const tuning = {
  max: 340,
  drive: 285,
  drag: 156,
  gravity: 1080,
  jump: 540,
  slope: 235,
  air: 0.45,
  tolerance: 0.84,
  radius: 21,
};
function course(row: string, id: number) {
  const terrain = Math.floor(id / 30),
    ground: Segment[] = [],
    hazards: Hazard[] = [],
    items: Prize[] = [],
    flags: number[] = [],
    targets: number[] = [];
  let x = 0;
  function line(end: number, y = 390, to = y) {
    ground.push({ x, y, end, to, platform: false });
    x = end;
  }
  line(360);
  for (const token of row) {
    if (token === " ") {
      flags.push(x);
      line(x + 300);
      continue;
    }
    const center =
      x +
      { ".": 230, b: 245, h: 290, g: 235, p: 260, w: 220, m: 235, x: 205 }[
        token
      ]!;
    const end = center + (token === "x" ? 187 : 220);
    if (token === "h") {
      line(center, 390, 308);
      line(end, 308, 390);
    } else if ("gx".includes(token)) {
      const half = token === "x" ? 106 : 70;
      line(center - half);
      x += half * 2;
      line(end);
    } else if (token === "p") {
      line(center - 85);
      x += 170;
      line(end);
      ground.push({
        x: center - 85,
        end: center + 85,
        y: 338,
        to: 338,
        platform: true,
      });
    } else {
      line(end);
      if (token !== ".")
        hazards.push({
          x: center,
          y: 390,
          w: token === "w" ? 55 : 47,
          h: token === "w" ? 76 : 45,
          kind: token,
        });
    }
    if (!".h".includes(token)) targets.push(center);
    for (const d of [-80, 0, 80]) {
      const y =
        token === "."
          ? 350
          : token === "h"
            ? 267 + Math.abs(d) * 0.33
            : 214 + d * d * 0.0046;
      items.push({ x: center + d, y, cup: d === 0 && "gpx".includes(token) });
    }
  }
  const finish = x + 180;
  line(x + 970);
  const level = {
    id,
    terrain,
    width: x,
    spawn: { x: 145, y: 390 },
    finish,
    ground,
    items,
    flags,
    hazards,
    targets,
    physics: { ...tuning },
  };
  if (
    !/^[.bhgpwmx ]+$/.test(row) ||
    !flags.length ||
    items.some((i) => !Number.isFinite(i.x) || i.x >= finish) ||
    ground.some((s) => s.end <= s.x || s.y < 200 || s.to > 400)
  )
    throw Error("Invalid course " + id);
  return level;
}
export const levels = routes.flatMap((r) => r.split("\n")).map(course);
export type Level = (typeof levels)[number];
