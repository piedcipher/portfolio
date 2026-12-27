/** Pen fight physics: two pens on a desk, seen from above. No drawing here, so it can be tested. */

export const HALF = 20; // half a pen's length
export const RADIUS = 2.4;
export const MAX_SPEED = 180;

const FRICTION = 130;
const SPIN_FRICTION = 16;
const BOUNCE = 0.7;
const INERTIA = (HALF * HALF) / 3; // of a thin rod, with a mass of 1
const STEP = 1 / 240;

export interface Pen {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  off: boolean;
}

export interface Desk {
  width: number;
  height: number;
}

export interface Shot {
  /** Where the pen is hit, from -1 (tail) to 1 (tip). */
  grip: number;
  direction: number;
  /** 0 to 1 */
  power: number;
}

export type Pens = [Pen, Pen];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Player 0 starts at the left of a wide desk, or at the bottom of a tall one. */
export function setUp({ width, height }: Desk): Pens {
  const wide = width > height;
  const place = (t: number): Pen => ({
    x: wide ? width * t : width / 2,
    y: wide ? height / 2 : height * (1 - t),
    angle: wide ? -Math.PI / 2 : 0,
    vx: 0,
    vy: 0,
    spin: 0,
    off: false,
  });
  return [place(0.3), place(0.7)];
}

export const pointOn = (pen: Pen, t: number) => ({
  x: pen.x + Math.cos(pen.angle) * HALF * t,
  y: pen.y + Math.sin(pen.angle) * HALF * t,
});

/** The closest spot on a pen, from -1 to 1, and how far away it is. */
export function closest(pen: Pen, x: number, y: number) {
  const t = clamp(((x - pen.x) * Math.cos(pen.angle) + (y - pen.y) * Math.sin(pen.angle)) / HALF, -1, 1);
  const point = pointOn(pen, t);
  return { t, ...point, distance: Math.hypot(x - point.x, y - point.y) };
}

export function flick(pen: Pen, { grip, direction, power }: Shot) {
  const speed = MAX_SPEED * clamp(power, 0, 1);
  const vx = Math.cos(direction) * speed;
  const vy = Math.sin(direction) * speed;
  const arm = { x: Math.cos(pen.angle) * HALF * grip, y: Math.sin(pen.angle) * HALF * grip };
  pen.vx += vx;
  pen.vy += vy;
  pen.spin += (arm.x * vy - arm.y * vx) / INERTIA;
}

export const isMoving = (pen: Pen) => !pen.off && (pen.vx !== 0 || pen.vy !== 0 || pen.spin !== 0);

/** Returns how hard the pens hit each other, or 0. */
function collide(a: Pen, b: Pen): number {
  // Pens touch where an end of one is close to the other. Two touching spots
  // mean they lie side by side, so the hit lands in the middle of them.
  const contacts = [-1, 1].flatMap((t) => {
    const endA = pointOn(a, t);
    const endB = pointOn(b, t);
    const onB = closest(b, endA.x, endA.y);
    const onA = closest(a, endB.x, endB.y);
    return [
      { ax: endA.x, ay: endA.y, bx: onB.x, by: onB.y, distance: onB.distance },
      { ax: onA.x, ay: onA.y, bx: endB.x, by: endB.y, distance: onA.distance },
    ];
  });
  const touching = contacts.filter(({ distance }) => distance < RADIUS * 2);
  if (!touching.length) return 0;

  const mean = (pick: (contact: (typeof contacts)[number]) => number) =>
    touching.reduce((sum, contact) => sum + pick(contact), 0) / touching.length;
  let nx = mean((c) => c.ax - c.bx);
  let ny = mean((c) => c.ay - c.by);
  let gap = Math.hypot(nx, ny);
  if (gap < 1e-6) {
    nx = a.x - b.x;
    ny = a.y - b.y;
    gap = 0;
  }
  const length = Math.hypot(nx, ny) || 1;
  nx /= length;
  ny /= length;

  const push = (RADIUS * 2 - gap) / 2;
  a.x += nx * push;
  a.y += ny * push;
  b.x -= nx * push;
  b.y -= ny * push;

  const x = mean((c) => (c.ax + c.bx) / 2);
  const y = mean((c) => (c.ay + c.by) / 2);
  const armA = { x: x - a.x, y: y - a.y };
  const armB = { x: x - b.x, y: y - b.y };
  const closing =
    (a.vx - a.spin * armA.y - b.vx + b.spin * armB.y) * nx + (a.vy + a.spin * armA.x - b.vy - b.spin * armB.x) * ny;
  if (closing >= 0) return 0;

  const turnA = armA.x * ny - armA.y * nx;
  const turnB = armB.x * ny - armB.y * nx;
  const impulse = (-(1 + BOUNCE) * closing) / (2 + (turnA * turnA + turnB * turnB) / INERTIA);
  a.vx += impulse * nx;
  a.vy += impulse * ny;
  a.spin += (turnA * impulse) / INERTIA;
  b.vx -= impulse * nx;
  b.vy -= impulse * ny;
  b.spin -= (turnB * impulse) / INERTIA;
  return impulse;
}

function slide(pen: Pen, desk: Desk) {
  if (pen.off) return;
  pen.x += pen.vx * STEP;
  pen.y += pen.vy * STEP;
  pen.angle += pen.spin * STEP;
  const speed = Math.hypot(pen.vx, pen.vy);
  const slower = Math.max(0, speed - FRICTION * STEP) / (speed || 1);
  pen.vx *= slower;
  pen.vy *= slower;
  pen.spin = Math.sign(pen.spin) * Math.max(0, Math.abs(pen.spin) - SPIN_FRICTION * STEP);
  // A pen tips over the edge once its middle is past it.
  pen.off = pen.x < 0 || pen.y < 0 || pen.x > desk.width || pen.y > desk.height;
}

/** Moves everything on by `seconds`. Returns the hardest hit along the way. */
export function advance(pens: Pens, desk: Desk, seconds: number): number {
  let hit = 0;
  for (let steps = Math.round(seconds / STEP); steps > 0; steps--) {
    pens.forEach((pen) => slide(pen, desk));
    if (!pens[0].off && !pens[1].off) hit = Math.max(hit, collide(...pens));
  }
  return hit;
}

/** Plays a shot to the end on copies of the pens. */
export function simulate(pens: Pens, desk: Desk, player: 0 | 1, shot: Shot): Pens {
  const copy: Pens = [{ ...pens[0] }, { ...pens[1] }];
  flick(copy[player], shot);
  for (let i = 0; i < 80 && copy.some(isMoving); i++) advance(copy, desk, 0.05);
  return copy;
}

/** The computer tries some shots in its head, picks the best, then plays it with a shaky hand. */
export function chooseShot(pens: Pens, desk: Desk, player: 0 | 1, shake: number, random = Math.random): Shot {
  const other = player === 0 ? 1 : 0;
  const me = pens[player];
  const them = pens[other];
  const room = (pen: Pen) => (pen.off ? 0 : Math.min(pen.x, pen.y, desk.width - pen.x, desk.height - pen.y));
  const spread = () => random() * 2 - 1;

  let best: Shot = { grip: 0, direction: 0, power: 0.5 };
  let bestScore = -Infinity;
  for (let i = 0; i < 50; i++) {
    const target = pointOn(them, spread() * 0.8);
    const shot = {
      grip: spread() * 0.6,
      direction: Math.atan2(target.y - me.y, target.x - me.x) + spread() * 0.15,
      power: 0.45 + random() * 0.55,
    };
    const result = simulate(pens, desk, player, shot);
    const score =
      (result[other].off ? 200 : 0) - (result[player].off ? 250 : 0) + room(result[player]) - 1.5 * room(result[other]);
    if (score > bestScore) [best, bestScore] = [shot, score];
  }
  return {
    grip: clamp(best.grip + spread() * shake, -1, 1),
    direction: best.direction + spread() * shake,
    power: clamp(best.power + spread() * shake, 0.2, 1),
  };
}
