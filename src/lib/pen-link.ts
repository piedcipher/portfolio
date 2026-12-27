import { setUp, type Desk, type Pen, type Pens, type Shot } from './pen-fight.ts';

/**
 * A Pen Fight turn packed into a link: the desk before the shot, the shot, and how it ended.
 * The ending travels too, so both players agree even if their browsers round differently.
 */
export interface Turn {
  shooter: 0 | 1;
  /** Including any point this shot won. */
  scores: [number, number];
  styles: [number, number];
  before: Pens;
  shot: Shot;
  after: Pens;
}

export const LINK_DESK: Desk = { width: 160, height: 96 };
export const WIN = 3;
export const STYLES = 4;

const VERSION = 1;
const CIRCLE = Math.PI * 2;
const SHIFT = 20000; // fallen pens can be at negative positions
const wrap = (angle: number) => ((angle % CIRCLE) + CIRCLE) % CIRCLE;
const pose = ({ x, y, angle }: Pen) => [Math.round(x * 100) + SHIFT, Math.round(y * 100) + SHIFT, Math.round(wrap(angle) * 1000)];

export function encode({ shooter, scores, styles, before, shot, after }: Turn): string {
  return [
    VERSION,
    shooter,
    ...scores,
    ...styles,
    ...before.flatMap(pose),
    Math.round((shot.grip + 1) * 1000),
    Math.round(wrap(shot.direction) * 1000),
    Math.round(shot.power * 1000),
    ...after.flatMap((pen) => [...pose(pen), Number(pen.off)]),
  ]
    .map((n) => n.toString(36))
    .join('.');
}

/** Returns null for anything that is not a turn this page could have made. */
export function decode(text: string): Turn | null {
  if (!/^[0-9a-z]{1,5}(\.[0-9a-z]{1,5}){22}$/.test(text)) return null;
  const n = text.split('.').map((part) => parseInt(part, 36));
  const within = (value: number, max: number) => value >= 0 && value <= max;
  const pen = (at: number, off = 0): Pen => ({
    x: (n[at] - SHIFT) / 100,
    y: (n[at + 1] - SHIFT) / 100,
    angle: n[at + 2] / 1000,
    vx: 0,
    vy: 0,
    spin: 0,
    off: off === 1,
  });
  const turn: Turn = {
    shooter: n[1] as 0 | 1,
    scores: [n[2], n[3]],
    styles: [n[4], n[5]],
    before: [pen(6), pen(9)],
    shot: { grip: n[12] / 1000 - 1, direction: n[13] / 1000, power: n[14] / 1000 },
    after: [pen(15, n[18]), pen(19, n[22])],
  };
  const onDesk = ({ x, y }: Pen) => within(x, LINK_DESK.width) && within(y, LINK_DESK.height);
  const valid =
    n[0] === VERSION &&
    within(n[1], 1) &&
    turn.scores.every((score) => within(score, WIN)) &&
    turn.scores[0] + turn.scores[1] < WIN * 2 &&
    turn.styles.every((style) => within(style, STYLES - 1)) &&
    turn.before.every(onDesk) &&
    [n[8], n[11], n[13], n[17], n[21]].every((angle) => within(angle, 6284)) &&
    within(n[12], 2000) &&
    within(n[14], 1000) &&
    within(n[18], 1) &&
    within(n[22], 1) &&
    turn.after.every((pen) => pen.off || onDesk(pen));
  return valid ? turn : null;
}

/** Who won a point with this shot, if anyone. */
export const scorer = ([a, b]: Pens): 0 | 1 | null => (a.off === b.off ? null : a.off ? 1 : 0);

/** The score before this shot, for showing the replay. */
export function scoresBefore({ scores, after }: Turn): [number, number] {
  const winner = scorer(after);
  return [Math.max(0, scores[0] - Number(winner === 0)), Math.max(0, scores[1] - Number(winner === 1))];
}

/** The desk the next player gets. */
export const nextPens = ({ after }: Turn): Pens =>
  after.some((pen) => pen.off) ? setUp(LINK_DESK) : [{ ...after[0] }, { ...after[1] }];

/** Pens and a shot rounded the way a link rounds them, so the sender plays exactly what the link says. */
export function rounded(pens: Pens, shot: Shot): { pens: Pens; shot: Shot } {
  const turn = decode(encode({ shooter: 0, scores: [0, 0], styles: [0, 0], before: pens, shot, after: pens }))!;
  return { pens: turn.before, shot: turn.shot };
}

