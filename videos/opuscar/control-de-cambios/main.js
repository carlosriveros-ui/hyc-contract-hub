// Control de cambios — Project Leader Lab · estilo Blueprint (Lemo-Opuscar). 1080×1080, 24 fps.
// Motor de dibujo (draw.js) y compositor de papel (paper.js) tomados del demo Blueprint de la biblioteca (MIT).
import { W, H, g, ov, inkC, fxC, ovC, setCam, clear, nibs, line, text, textW, dim, LW, FONT, rect, hatch, knock, balloon, fxShadow, cam } from './draw.js';
import { makePaper } from './paper.js';
import { f, camMatrix } from './draw.js';

const out = document.getElementById('c');
const comp = makePaper(out, W, H);
await Promise.all(['400 40px Architects', '400 40px B612', '700 40px B612'].map(s => document.fonts.load(s)));

const SW = 2600, SH = 2000;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const P = (t, t0, d) => clamp((t - t0) / d);

// ——— línea de tiempo (segundos). Sección A 96 bpm (0–10), B 120 bpm (10–16), colapso 16–19, silencio, C 96 bpm desde 22 ———
export const DUR = 37.0;
const REVS = [10.0, 12.0, 13.5, 14.5];
const SAG = [16.0, 19.0];
const LIFT = [22.0, 1.25];
const ROWS_T = [23.75, 24.375, 25.0, 25.625];   // evaluación de cada solicitud
const CLEAN = [26.25, 1.9];
const STAMP = 29.5;
const SLOGAN = 31.8;
const SUBS = [
  [0.4, 4.4, 'Todo proyecto empieza con un plano.', 210],
  [4.5, 8.7, 'REV. 0 · Línea base aprobada.', 150],
  [10.6, 15.8, 'Cambios que llegan sin pasar por nadie.', 36],
  [19.4, 22.9, '¿Quién evaluó el impacto?', 30],
  [23.4, 28.7, 'Cada cambio se evalúa: alcance, tiempo y costo.', 36],
  [31.6, 37.0, 'Lidera proyectos con criterio y propósito.', 30],
];

// ——— cámara: segmentos [t0, t1, desde, hasta]; un segmento nuevo sin interpolar = corte ———
const C = (x, y, z) => ({ x, y, z });
const WIDE = C(1300, 1000, .415), TBK = C(2110, 1600, 1.28);
const SEGS = [
  [0, 2.5, C(800, 880, .78), C(800, 880, .78)],
  [2.5, 8.75, C(800, 880, .78), C(910, 1240, .98)],
  [8.75, 10.0, TBK, C(2110, 1610, 1.31)],
  [10.0, 16.0, C(950, 1110, .81), C(960, 1100, .79)],
  [16.0, 19.2, C(960, 1100, .79), WIDE],
  [19.2, 22.0, WIDE, WIDE],
  [22.0, 23.25, WIDE, C(1150, 1080, .56)],
  [23.25, 24.4, C(1150, 1080, .56), C(2100, 1040, 1.05)],
  [24.4, 26.0, C(2100, 1040, 1.05), C(2110, 1030, 1.07)],
  [26.0, 28.875, C(925, 1150, .9), C(925, 1140, .95)],
  [28.875, 31.0, TBK, C(2110, 1610, 1.33)],
  [31.0, 34.0, C(2110, 1610, 1.33), WIDE],
  [34.0, 99, WIDE, WIDE],
];
function bump(t, t0, a = 5) { const d = t - t0; return d < 0 || d > .6 ? 0 : Math.exp(-d * 9) * Math.sin(d * 55) * a; }
function camAt(t) {
  const s = SEGS.find(s => t >= s[0] && t < s[1]) || SEGS[SEGS.length - 1];
  const k = s[1] - s[0] > 0 ? ease(clamp((t - s[0]) / (s[1] - s[0]))) : 0;
  let x = lerp(s[2].x, s[3].x, k), y = lerp(s[2].y, s[3].y, k), z = lerp(s[2].z, s[3].z, k);
  for (const r of REVS) y += bump(t, r, 4);
  y += bump(t, STAMP, 7);
  return { x, y, z, r: 0 };
}

// ——— lámina: margen, encabezado ———
function border(u) {
  const st = (i) => clamp(u * 3 - i);
  line(rect(46, 46, SW - 46, SH - 46), { w: LW.hair, closed: true, u: st(0), nib: false });
  line(rect(80, 80, SW - 80, SH - 80), { w: LW.out * 1.3, closed: true, u: st(1), nib: false });
  const uz = st(2);
  for (let i = 1; i < 8; i++) { const x = 80 + (SW - 160) * i / 8; line([[x, 46], [x, 80]], { w: LW.hair, u: uz, nib: false }); line([[x, SH - 80], [x, SH - 46]], { w: LW.hair, u: uz, nib: false }); }
  for (let i = 1; i < 5; i++) { const y = 80 + (SH - 160) * i / 5; line([[46, y], [80, y]], { w: LW.hair, u: uz, nib: false }); line([[SW - 80, y], [SW - 46, y]], { w: LW.hair, u: uz, nib: false }); }
  if (uz > .5) {
    for (let i = 0; i < 8; i++) { const x = 80 + (SW - 160) * (i + .5) / 8; text(String(8 - i), x, 73, { size: 22, align: 'center', font: FONT.tech, v: .8 }); text(String(8 - i), x, SH - 55, { size: 22, align: 'center', font: FONT.tech, v: .8 }); }
    for (let i = 0; i < 5; i++) { const y = 80 + (SH - 160) * (i + .5) / 5 + 8; text('EDCBA'[i], 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8 }); text('EDCBA'[i], SW - 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8 }); }
  }
}
function header(t) {
  const u = P(t, .5, 1.6), u2 = P(t, 2.0, 1.0);
  text('CONTROL DE CAMBIOS', 170, 330, { size: 104, font: FONT.hand, ls: 10, u });
  const w = textW('CONTROL DE CAMBIOS', 104, FONT.hand, 10);
  line([[170, 356], [170 + w, 356]], { w: LW.out, u: P(t, 1.6, .6), nib: false });
  line([[170, 366], [170 + w, 366]], { w: LW.hair, u: P(t, 1.7, .6), nib: false });
  text('PROJECT LEADER LAB  ·  LÁMINA 01  ·  ALZADO PRINCIPAL', 172, 412, { size: 30, font: FONT.tech, weight: 700, ls: 5, u: u2 });
  text('LIDERA PROYECTOS CON CRITERIO Y PROPÓSITO.', 172, 474, { size: 40, font: FONT.hand, ls: 3, u: P(t, SLOGAN, 2.2) });
}

// ——— el edificio (REV. 0) ———
const G = 1650, X0 = 600, X1 = 1250, FH = 230, XC = 925;
const COLS = [600, 816.7, 1033.3, 1250];
const mapP = (pts, w) => w ? pts.map(w) : pts;
function windows(floor, w, v, u, dx = 0) {
  for (let b = 0; b < 3; b++) {
    if (floor === 0 && b === 1) continue;   // puerta
    const x0 = COLS[b] + 48 + dx, x1 = COLS[b + 1] - 48 + dx, y1 = G - FH * floor - 70, y0 = y1 - 100;
    line(mapP(rect(x0, y0, x1, y1), w), { w: LW.det, closed: true, u: clamp(u * 3 - b), v });
    line(mapP([[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], w), { w: LW.thin, u: clamp(u * 3 - b - .5), v, nib: false });
  }
}
function building(L, o = {}) {
  const w = o.warp, v = o.v ?? 1;
  if (v <= 0) return;
  const ln = (pts, op = {}) => line(mapP(pts, w), { ...op, v: (op.v ?? 1) * v });
  // ejes
  ln([[XC, G + 150], [XC, G - 600]], { w: LW.hair, dash: 'center', u: L.axes, v: .8 });
  COLS.forEach((x, i) => ln([[x, G + 110], [x, G - 540]], { w: LW.hair, dash: 'center', u: clamp(L.axes * 1.4 - i * .12), v: .7, nib: false }));
  // terreno y cimentación
  ln([[330, G], [1520, G]], { w: LW.out, u: L.out });
  const ft = rect(570, G + 6, 1280, G + 72);
  ln(ft, { w: LW.det, closed: true, u: L.out });
  if (L.hatch > 0) hatch(mapP(ft, w), { sp: 12, u: L.hatch, v: .8 * v });
  for (let i = 0; i < 9; i++) { const x = 360 + i * 22; ln([[x, G + 8], [x - 16, G + 24]], { w: LW.hair, u: clamp(L.hatch * 2 - i * .08), nib: false }); }
  for (let i = 0; i < 9; i++) { const x = 1320 + i * 22; ln([[x, G + 8], [x - 16, G + 24]], { w: LW.hair, u: clamp(L.hatch * 2 - i * .08), nib: false }); }
  // estructura: fachada, losas, pretil, columnas
  ln(rect(X0, G - 2 * FH, X1, G), { w: LW.out, closed: true, u: L.out });
  ln([[X0, G - FH], [X1, G - FH]], { w: LW.det, u: clamp(L.out * 1.4 - .3) });
  ln(rect(X0 - 12, G - 2 * FH - 40, X1 + 12, G - 2 * FH), { w: LW.det, closed: true, u: clamp(L.out * 1.4 - .4) });
  COLS.slice(1, 3).forEach((x, i) => ln([[x, G], [x, G - 2 * FH]], { w: LW.thin, u: clamp(L.det * 2 - i * .3), v: .85, nib: false }));
  // vanos
  windows(0, w, v, L.det); windows(1, w, v, clamp(L.det * 1.2 - .2));
  ln(rect(XC - 48, G - 175, XC + 48, G), { w: LW.det, closed: true, u: L.det });
  // cotas y globos
  dim(mapP([[X0, G + 72]], w)[0], mapP([[X1, G + 72]], w)[0], 70, '8,50', { u: L.dims, size: 30 });
  const top = o.top ?? (G - 2 * FH - 40);
  dim(mapP([[X0 - 12, G]], w)[0], mapP([[X0 - 12, top]], w)[0], -80, o.hLabel || '6,50', { u: L.dims, size: 30 });
  if (L.balloons > 0 && v > .3) {
    balloon(mapP([[1180, G + 40]], w)[0], [1420, G + 150], 1, { u: L.balloons });
    balloon(mapP([[X1, G - 300]], w)[0], [1430, G - 360], 2, { u: clamp(L.balloons * 1.3 - .15) });
    balloon(mapP([[X1 - 80, G - 480]], w)[0], [1440, G - 520], 3, { u: clamp(L.balloons * 1.3 - .3) });
  }
  if (L.fig > 0) {
    text('FIG. 1', XC, G + 230, { size: 54, font: FONT.hand, ls: 6, align: 'center', u: L.fig, v });
    line([[XC - 90, G + 246], [XC + 90, G + 246]], { w: LW.det, u: clamp(L.fig * 2 - 1), v, nib: false });
  }
}

// ——— revisiones sin control (en el "calco") ———
function cloudPts(cx, cy, rx, ry, n = 16, bumpR = .16) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    const A = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry], B = [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / L, ny = -(B[0] - A[0]) / L;
    for (let k = 0; k <= 6; k++) { const s = k / 6, b = Math.sin(Math.PI * s) * L * bumpR * 2.2; p.push([A[0] + (B[0] - A[0]) * s - nx * b, A[1] + (B[1] - A[1]) * s - ny * b]); }
  }
  return p;
}
function revTag(n, x, y, u, w, v) {
  if (u <= 0) return;
  const tri = mapP([[x, y - 30], [x + 30, y + 22], [x - 30, y + 22]], w);
  line(tri, { w: LW.det, closed: true, u, v, nib: false });
  const q = mapP([[x, y + 14]], w)[0];
  if (u > .5) text(String(n), q[0], q[1], { size: 30, align: 'center', v });
}
const REV_GEO = [
  { // REV 1 · +1 piso, desalineado
    body: [[X0 + 10, G - 468], [X1 + 18, G - 470], [X1 + 22, G - 702], [X0 + 6, G - 698]],
    extra: () => [rect(X0 + 60, G - 640, X0 + 160, G - 545), rect(X0 + 290, G - 642, X0 + 390, G - 547), rect(X0 + 510, G - 644, X0 + 610, G - 549)],
    cloud: [925, G - 585, 400, 175], tag: [500, G - 720],
  },
  { // REV 2 · ventanal que cruza columnas
    body: [[640, G - 205], [1210, G - 203], [1212, G - 58], [638, G - 60]],
    extra: () => [[[780, G - 205], [780, G - 58]], [[925, G - 204], [925, G - 59]], [[1070, G - 204], [1070, G - 59]]],
    cloud: [925, G - 132, 345, 120], tag: [1300, G - 250], open: true,
  },
  { // REV 3 · otra cubierta encima de la que había
    body: [[560, G - 698], [930, G - 905], [1300, G - 704]],
    extra: () => [[[572, G - 700], [934, G - 890], [1290, G - 712]]],
    cloud: [930, G - 790, 420, 150], tag: [480, G - 860], open: true,
  },
  { // REV 4 · voladizo sin apoyo
    body: [[X1 + 22, G - 702], [1520, G - 700], [1522, G - 610], [X1 + 20, G - 612]],
    extra: () => [[[1380, G - 610], [1395, G - 560]], [[1395, G - 560], [1370, G - 520]]],
    cloud: [1400, G - 650, 170, 115], tag: [1560, G - 770],
  },
];
function revisions(t, w, v = 1) {
  REV_GEO.forEach((R, i) => {
    const t0 = REVS[i], sp = i < 2 ? .9 : .55;
    const u = P(t, t0, sp);
    if (u <= 0) return;
    line(mapP(R.body, w), { w: LW.out, closed: !R.open, u, v });
    R.extra().forEach((pts, k) => line(mapP(pts, w), { w: LW.det, closed: pts.length === 4 && !Array.isArray(pts[0][0]) && !R.open && i !== 3, u: clamp(u * 2 - .4 - k * .15), v, nib: false }));
    line(mapP(cloudPts(...R.cloud), w), { w: LW.thin, closed: true, u: P(t, t0 + sp * .6, .5), v: .9 * v, nib: false });
    revTag(i + 1, R.tag[0], R.tag[1], P(t, t0 + sp * .5, .3), w, v);
  });
  // garabatos de última hora
  for (const [t0, pts] of [[15.0, [[700, G - 330], [760, G - 280], [720, G - 250], [800, G - 300]]], [15.5, [[1100, G - 820], [1160, G - 760], [1120, G - 740]]]]) line(mapP(pts, w), { w: LW.thin, u: P(t, t0, .35), v });
}
// deformación: el edificio cede (inclinación + voladizo que cae)
function sagWarp(c) {
  if (c <= 0) return null;
  return ([x, y]) => {
    const h = clamp((G - y) / 730, 0, 1.4);
    let nx = x + c * h * h * 80, ny = y + c * h * h * 16;
    if (x > X1 + 15 && y < G - 500) ny += c * (x - X1) * .36;
    return [nx, ny];
  };
}
function cracks(c, w, v) {
  if (c <= .3) return;
  const u = clamp((c - .3) / .5);
  for (const pts of [[[760, G - 230], [800, G - 300], [785, G - 350], [830, G - 420]], [[1100, G], [1080, G - 80], [1120, G - 150]], [[980, G - 470], [1010, G - 560], [990, G - 640]]]) line(mapP(pts, w), { w: LW.thin, u, v, nib: false });
}
// el piso aprobado, dibujado limpio (REV. 5)
function cleanFloor(u) {
  if (u <= 0) return;
  const y0 = G - 3 * FH, y1 = G - 2 * FH - 40;
  if (u > .05) knock(rect(X0 - 14, y0 - 42, X1 + 14, y1 + 1));
  line(rect(X0, y0, X1, G - 2 * FH), { w: LW.out, closed: true, u: clamp(u * 1.6) });
  line(rect(X0 - 12, y0 - 40, X1 + 12, y0), { w: LW.det, closed: true, u: clamp(u * 1.6 - .3) });
  COLS.slice(1, 3).forEach((x, i) => line([[x, G - 2 * FH], [x, y0]], { w: LW.thin, u: clamp(u * 2 - .5 - i * .1), v: .85, nib: false }));
  windows(2, null, 1, clamp(u * 1.6 - .5));
  if (u > .7) balloon([X1, G - 580], [1440, G - 650], 4, { u: clamp((u - .7) / .3) });
  revTag(5, 500, G - 760, clamp((u - .6) / .2), null, 1);
}

// ——— columna derecha: notas, solicitudes, cajetín ———
const RX0 = 1700, RX1 = 2520;
function wrap(str, size, maxW) {
  const words = str.split(' '), o = []; let cur = '';
  for (const w of words) { const s = cur ? cur + ' ' + w : w; if (textW(s, size) > maxW && cur) { o.push(cur); cur = w; } else cur = s; }
  if (cur) o.push(cur); return o;
}
function notesCol(t) {
  const u = P(t, 2.6, .8);
  text('NOTAS GENERALES', RX0, 150, { size: 26, font: FONT.tech, weight: 700, ls: 3, u });
  line([[RX0, 162], [RX0 + 300, 162]], { w: LW.thin, u, nib: false });
  const all = [['COTAS EN METROS.', u], ['NO MEDIR SOBRE EL PLANO.', u], ...SUBS.map(s => [s[2], P(t, s[0] + .4, 1.4)])];
  let y = 206, n = 1;
  for (const [s, uu] of all) {
    const ls = wrap(s.toUpperCase(), 23, 760);
    if (uu > 0) {
      text(n + '.', RX0, y, { size: 23, u: clamp(uu * 4), nib: false });
      ls.forEach((l, i) => text(l, RX0 + 38, y + i * 31, { size: 23, u: clamp(uu * ls.length - i), nib: false }));
    }
    y += ls.length * 31 + 10; n++;
  }
}
const REQ = [
  ['SC-01', '+1 PISO', [1, 1, 1]],
  ['SC-02', 'VENTANAL', [1, 0, 0]],
  ['SC-03', 'OTRA CUBIERTA', [0, 1, 0]],
  ['SC-04', 'VOLADIZO', [0, 0, 0]],
];
const TC = [RX0, 1810, 2090, 2190, 2290, 2400, RX1], TY0 = 760, TRH = 86;
function mark(x, y, ok, u) {
  if (u <= 0) return;
  if (ok) line([[x - 16, y], [x - 4, y + 14], [x + 18, y - 16]], { w: LW.det, u });
  else { line([[x - 14, y - 14], [x + 14, y + 14]], { w: LW.det, u: clamp(u * 2) }); line([[x + 14, y - 14], [x - 14, y + 14]], { w: LW.det, u: clamp(u * 2 - 1) }); }
}
function requests(t) {
  const u = P(t, 3.2, 1.2);
  text('SOLICITUDES DE CAMBIO', RX0, TY0 - 18, { size: 26, font: FONT.tech, weight: 700, ls: 3, u });
  const y1 = TY0 + 50 + TRH * 4;
  line(rect(RX0, TY0, RX1, y1), { w: LW.det, closed: true, u, nib: false });
  for (let i = 1; i < TC.length - 1; i++) line([[TC[i], TY0], [TC[i], y1]], { w: LW.hair, u, nib: false });
  for (let r = 0; r < 4; r++) line([[RX0, TY0 + 50 + TRH * r], [RX1, TY0 + 50 + TRH * r]], { w: LW.hair, u, nib: false });
  ['SC', 'DESCRIPCIÓN', 'ALCANCE', 'TIEMPO', 'COSTO', '¿APRUEBA?'].forEach((h, i) => text(h, (TC[i] + TC[i + 1]) / 2, TY0 + 33, { size: h.length > 8 ? 14 : 17, font: FONT.tech, align: 'center', v: .8, u, nib: false }));
  REQ.forEach(([id, desc, ok], r) => {
    const yc = TY0 + 50 + TRH * r + TRH / 2;
    const ud = P(t, REVS[r] + .3, .6);   // se anotan al llegar, sin evaluar
    text(id, (TC[0] + TC[1]) / 2, yc + 10, { size: 26, align: 'center', u: ud, nib: false });
    text(desc, TC[1] + 14, yc + 10, { size: 26, u: ud, nib: false });
    const te = ROWS_T[r];
    ok.forEach((k, c) => mark((TC[2 + c] + TC[3 + c]) / 2, yc, k, P(t, te + c * .156, .14)));
    const all = ok.every(Boolean), ua = P(t, te + .47, .2);
    text(all ? 'SÍ' : 'NO', (TC[5] + TC[6]) / 2, yc + 11, { size: 30, align: 'center', u: ua, nib: false });
    if (!all) line([[TC[1] + 8, yc], [TC[2] - 8, yc - 4]], { w: LW.det, u: P(t, te + .5, .25), nib: false });
  });
}
const TBY = { y0: 1380, title: 1470, rh0: 1500, rh: 30, est: 1710, lab: 1800, y1: 1920 };
const REVROWS = [['0', 'LÍNEA BASE', 3.0], ['1', '+1 PISO', REVS[0] + .4], ['2', 'VENTANAL', REVS[1] + .4], ['3', 'OTRA CUBIERTA', REVS[2] + .3], ['4', 'VOLADIZO', REVS[3] + .3], ['5', '+1 PISO · SC-01 EVALUADA', CLEAN[0] + 1.2]];
function titleBlock(t) {
  const u = P(t, 3.0, 1.0), Y = TBY;
  line(rect(RX0, Y.y0, RX1, Y.y1), { w: LW.out * 1.2, closed: true, u, nib: false });
  for (const y of [Y.title, Y.rh0, Y.est, Y.lab]) line([[RX0, y], [RX1, y]], { w: LW.det, u, nib: false });
  for (let i = 1; i < 7; i++) line([[RX0, Y.rh0 + Y.rh * i], [RX1, Y.rh0 + Y.rh * i]], { w: LW.hair, u, nib: false });
  line([[RX0 + 90, Y.title], [RX0 + 90, Y.est]], { w: LW.hair, u, nib: false });
  const lab = (s, x, y) => text(s, x + 10, y + 19, { size: 14, font: FONT.tech, v: .75, ls: 1.5, u, nib: false });
  lab('TÍTULO', RX0, Y.y0); lab('REV.', RX0, Y.title - 2); lab('DESCRIPCIÓN', RX0 + 90, Y.title - 2); lab('ESTADO', RX0, Y.est); lab('PROYECTO', RX0, Y.lab);
  text('CONTROL DE CAMBIOS', RX0 + 20, Y.y0 + 72, { size: 50, ls: 3, u: P(t, 3.4, .9), nib: false });
  REVROWS.forEach(([n, d, t0], i) => {
    const y = Y.rh0 + Y.rh * (i + 1) - 7, uu = P(t, t0, .5);
    text(n, RX0 + 45, y, { size: 24, align: 'center', u: uu, nib: false });
    text(d, RX0 + 104, y, { size: 24, u: uu, nib: false });
    if (i >= 1 && i <= 4) line([[RX0 + 100, y - 8], [RX0 + 104 + textW(d, 24) + 12, y - 9]], { w: LW.det, u: P(t, ROWS_T[i - 1] + .55, .25), nib: false });
  });
  const st = t < STAMP ? 'EN REVISIÓN' : 'REV. 5';
  text(st, RX0 + 24, Y.est + 70, { size: 40, font: FONT.tech, weight: 700, ls: 5, u: P(t, 3.6, .8), v: t < STAMP ? 1 : .55, nib: false });
  text('PROJECT LEADER LAB', RX0 + 24, Y.lab + 80, { size: 44, font: FONT.tech, weight: 700, ls: 6, u: P(t, 3.8, 1.0), nib: false });
}
function stampAt(x, y, s, a, word) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, x, y, -.12); f.scale(s, s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineWidth = 9; f.strokeRect(-230, -62, 460, 124);
  f.lineWidth = 3; f.strokeRect(-216, -49, 432, 98);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `700 80px ${FONT.tech}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.letterSpacing = '10px';
  f.fillText(word, 6, 4); f.letterSpacing = '0px'; f.setTransform(1, 0, 0, 1, 0, 0);
}

// ——— notas en pantalla (subtítulos del estilo) ———
function subtitle(n, str, u, a, y0) {
  if (a <= 0) return;
  const c = ov; c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = `400 34px Architects`; const tw = c.measureText(str).width;
  const x0 = 40, x1 = x0 + 118 + tw + 36, y1 = y0 + 78;
  c.globalAlpha = a;
  c.fillStyle = 'rgba(13,30,66,.86)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.strokeStyle = 'rgba(232,240,250,.95)';
  c.lineWidth = 2; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 1; c.strokeRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12);
  c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0 + 108, y0 + 14); c.lineTo(x0 + 108, y1 - 14); c.stroke();
  c.fillStyle = 'rgba(232,240,250,1)'; c.font = `700 17px B612`; c.letterSpacing = '3px'; c.textBaseline = 'middle'; c.textAlign = 'center';
  c.fillText('NOTA', x0 + 56, y0 + 26);
  c.font = `700 30px B612`; c.fillText(String(n), x0 + 56, y0 + 54); c.letterSpacing = '0px'; c.textAlign = 'left';
  c.font = `400 34px Architects`; c.save(); c.beginPath(); c.rect(x0 + 118, y0, (tw + 24) * u, y1 - y0); c.clip();
  c.fillText(str, x0 + 128, (y0 + y1) / 2 + 3); c.restore(); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
}

// ——— eventos de sonido (para mix.py) ———
export const EV = [];
const ev = (t, type, d = .3, extra = {}) => EV.push({ t: +t.toFixed(3), type, d, ...extra });
ev(0.0, 'pen', .9); ev(.5, 'letter', 1.6); ev(1.6, 'pen', .5); ev(2.0, 'letter', 1.0);
ev(2.5, 'pen', .9); ev(2.6, 'letter', 1.2); ev(3.0, 'pen', 1.2); ev(3.4, 'letter', 1.0); ev(4.375, 'pen', .7); ev(4.9, 'pen', .6);
ev(5.0, 'hatch', .9); ev(5.625, 'pen', .6); ev(6.25, 'pen', .5); ev(6.9, 'letter', .8);
ev(8.75, 'cut', .1); ev(9.0, 'letter', .6);
REVS.forEach((r, i) => { ev(r, 'slap', .4); ev(r + .02, 'pen', i < 2 ? .9 : .55, { v: 1.2 }); ev(r + .3, 'letter', .5); });
ev(15.0, 'pen', .35); ev(15.5, 'pen', .35);
ev(SAG[0], 'creak', 3.0); ev(SAG[0] + .2, 'tickdown', 2.8);
SUBS.forEach(s => ev(s[0], 'letter', .35, { v: .5 }));
ev(LIFT[0], 'lift', 1.0); ev(23.25, 'slide', .8);
ROWS_T.forEach((te, r) => { REQ[r][2].forEach((k, c) => ev(te + c * .156, 'tick', .05)); ev(te + .47, 'letter', .2); if (!REQ[r][2].every(Boolean)) ev(te + .5, 'pen', .25); });
ev(26.0, 'cut', .1); ev(CLEAN[0], 'pen', 1.9, { v: 1.1 }); ev(CLEAN[0] + 1.2, 'letter', .5);
ev(28.875, 'cut', .1); ev(STAMP - .25, 'whoosh', .3); ev(STAMP, 'stamp', .5);
ev(SLOGAN, 'letter', 2.2);
EV.sort((a, b) => a.t - b.t);

// ——— render ———
window.render = (t) => {
  const c = camAt(t); setCam(c); clear();
  border(P(t, .1, 1.2));
  header(t);
  notesCol(t); requests(t); titleBlock(t);
  // edificio
  const L0 = { axes: P(t, 0, 1.0) * 0 + P(t, 0, .9), out: P(t, 3.0, 1.2), det: P(t, 4.375, 1.0), hatch: P(t, 5.0, .9), dims: P(t, 5.625, .7), balloons: P(t, 6.25, .6), fig: P(t, 6.9, .8) };
  const sag = ease(P(t, SAG[0], SAG[1] - SAG[0]));
  const lift = ease(P(t, LIFT[0], LIFT[1]));
  const cleanU = P(t, CLEAN[0], CLEAN[1]);
  if (t < LIFT[0]) {
    const w = sagWarp(sag);
    building(L0, { warp: w });
    revisions(t, w);
    cracks(sag, w, 1);
  } else {
    // el calco se levanta: debajo queda la línea base limpia
    const top = cleanU > .5 ? G - 3 * FH - 40 : undefined;
    building(L0, { v: clamp(lift * 1.3), top, hLabel: cleanU > .5 ? '9,50' : '6,50' });
    cleanFloor(cleanU);
    if (lift < 1) {
      const dx = lift * 520, dy = -lift * 380, w0 = sagWarp(1), w = p => { const q = w0(p); return [q[0] + dx, q[1] + dy]; };
      const v = 1 - lift;
      building(L0, { warp: w, v });
      revisions(99, w, v); cracks(1, w, v);
      fxShadow(rect(380 + dx + 30, 600 + dy + 40, 1620 + dx + 30, 1800 + dy + 40), .35 * Math.sin(Math.PI * lift), 40);
    }
  }
  nibs();
  // sello APROBADO (único color: dorado PLL)
  const sa = P(t, STAMP - .06, .06);
  if (sa > 0) stampAt(RX0 + 500, TBY.est + 50, lerp(1.25, 1, P(t, STAMP - .06, .12)), .95 * sa, 'APROBADO');
  // notas en pantalla
  SUBS.forEach(([t0, t1, str, y0], i) => { if (t >= t0 && t < t1) subtitle(i + 1, str, P(t, t0, .35), Math.min(1, (t1 - t) / .25), y0); });
  comp(inkC, fxC, ovC, { sheet: [SW, SH], cam: c, seed: 5 });
};
window.DUR = DUR; window.EV = EV;
window.SUBS = SUBS.map(([t0, t1, text]) => ({ t0, t1, text }));
window.TEXTS = t => SUBS.filter(s => t >= s[0] && t < s[1]).map(s => ({ id: 'nota' + s[0], text: s[2], x0: 40, y0: s[3], x1: 1040, y1: s[3] + 78 }));
window.READY = true;
