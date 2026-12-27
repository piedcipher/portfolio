import { advance, chooseShot, closest, flick, HALF, isMoving, pointOn, RADIUS, setUp, type Pens, type Shot } from '../lib/pen-fight';
import { decode, encode, LINK_DESK as desk, nextPens, rounded, scorer, scoresBefore, STYLES, WIN, type Turn } from '../lib/pen-link';

const PULL = 42; // how far to pull back for full power
const EDGE = 9; // space around the desk, where fallen pens are seen dropping

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = find<HTMLCanvasElement>('desk');
const context = canvas.getContext('2d')!;
const modes = document.querySelectorAll<HTMLElement>('[data-mode]');

let tall = false; // on phones the same desk is drawn standing up
let scale = 1;
let pens: Pens = setUp(desk);
let falling = [0, 0]; // 0 on the desk, up to 1 when out of sight
let mode = 'easy';
let turn: 0 | 1 = 0;
let starter: 0 | 1 = 0;
let scores = [0, 0];
let state: 'aim' | 'moving' | 'waiting' | 'over' = 'aim';
let aim: Shot | null = null;
let pull: { id: number; grip: number } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let last = 0;
let running = false;
let styles: [number, number] = [0, 0];
let replay: Turn | null = null; // a friend's shot being shown
let sending: { before: Pens; shot: Shot } | null = null; // our own shot in a link game
let me: 0 | 1 = 0; // which pen is ours in a link game

// Sound: a short, dry tap
let audio: AudioContext | undefined;
let soundOn = true;
function tap(strength: number, pitch = 1) {
  if (!soundOn) return;
  audio ??= new AudioContext();
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(1500 * pitch, now);
  tone.frequency.exponentialRampToValueAtTime(320 * pitch, now + 0.05);
  volume.gain.setValueAtTime(Math.min(0.5, 0.05 + strength / 250), now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.1);
}

// Remembered between visits. Storage can be blocked, and the game works without it.
interface Saved {
  pen: number;
  streak: Record<string, number>;
  best: Record<string, number>;
  /** Link turns already answered or sent from here: the turn opened, then the turn it led to. */
  turns: [string, string][];
}
const saved: Saved = { pen: 0, streak: {}, best: {}, turns: [] };
try {
  Object.assign(saved, JSON.parse(localStorage.getItem('pen-fight') ?? '{}'));
} catch {}
const save = () => {
  try {
    localStorage.setItem('pen-fight', JSON.stringify(saved));
  } catch {}
};

// Turns and scores
const names = () => {
  if (mode === 'friend') return ['Blue', 'Red'];
  if (mode === 'link') return me === 0 ? ['You', 'Friend'] : ['Friend', 'You'];
  return ['You', 'Computer'];
};
const computerPlays = () => (mode === 'easy' || mode === 'hard') && turn === 1;
const say = (text: string) => (find('status').textContent = text);

function showScores() {
  names().forEach((name, i) => {
    find(`name-${i}`).textContent = name;
    find(`score-${i}`).textContent = String(scores[i]);
  });
}

function startTurn() {
  state = 'aim';
  aim = pull = null;
  if (!computerPlays()) return say(mode === 'friend' ? `${names()[turn]}'s turn` : 'Your turn');
  say('Computer is aiming…');
  timer = setTimeout(() => {
    const shot = chooseShot(pens, desk, 1, mode === 'hard' ? 0.05 : 0.28);
    aim = shot;
    draw();
    timer = setTimeout(() => shoot(shot), 450);
  }, 550);
}

function showStreak() {
  const streak = saved.streak[mode] ?? 0;
  const best = saved.best[mode] ?? 0;
  find('streak').hidden = !best;
  find('streak').textContent = `Win streak on ${mode}: ${streak} 🔥 Best: ${best}`;
}

function countGame(won: boolean) {
  if (mode !== 'easy' && mode !== 'hard') return;
  saved.streak[mode] = won ? (saved.streak[mode] ?? 0) + 1 : 0;
  saved.best[mode] = Math.max(saved.best[mode] ?? 0, saved.streak[mode]);
  save();
  showStreak();
}

function startRound() {
  pens = setUp(desk);
  falling = [0, 0];
  turn = starter;
  startTurn();
  draw();
}

function newGame() {
  clearTimeout(timer);
  replay = sending = null;
  me = 0;
  scores = [0, 0];
  starter = 0;
  styles = [saved.pen, mode === 'link' ? 0 : Math.floor(Math.random() * STYLES)];
  find('send').hidden = true;
  if (location.hash.startsWith(LINK)) history.replaceState(null, '', `#${document.body.dataset.emoji!.split(' ')[0]}`);
  showScores();
  showStreak();
  startRound();
  if (mode === 'link') say('Take the first shot');
}

// Playing by link
const LINK = '#play=';

function setMode(value: string) {
  mode = value;
  modes.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === value)));
}

/** Shows a turn that was played here, ready to send. */
function offer(code: string, turn: Turn) {
  const winner = turn.scores.indexOf(WIN);
  const url = `${location.origin}${location.pathname}${LINK}${code}`;
  const text = winner === -1 ? 'Your turn in Pen Fight! 🖊️' : winner === turn.shooter ? 'I won our Pen Fight! 🏆' : 'You won our Pen Fight! 🏆';
  state = 'over';
  say(winner === -1 ? "Friend's turn" : winner === me ? 'You win! 🏆' : 'Friend wins! 🏆');
  find('send-text').textContent =
    winner === -1 ? 'Shot taken. Send this link to your friend so they can play theirs.' : 'Game over. Send the link so your friend can see how it ended.';
  find('copy-turn').dataset.copy = `${text} ${url}`;
  find<HTMLAnchorElement>('whatsapp').href = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  find('share').hidden = !navigator.share;
  find('share').onclick = () => void navigator.share({ text, url }).catch(() => {});
  find('send').hidden = false;
}

function finishOwnShot({ before, shot }: { before: Pens; shot: Shot }) {
  const winner = scorer(pens);
  if (winner !== null) scores[winner]++;
  const code = encode({ shooter: me, scores: [scores[0], scores[1]], styles, before, shot, after: pens });
  const opened = location.hash.startsWith(LINK) ? location.hash.slice(LINK.length) : '';
  saved.turns = [...saved.turns, [opened, code] as [string, string]].slice(-30);
  save();
  history.replaceState(null, '', LINK + code);
  sending = null;
  showScores();
  offer(code, decode(code)!);
  find('send').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function finishReplay(played: Turn) {
  replay = null;
  scores = [...played.scores];
  showScores();
  const winner = scores.indexOf(WIN);
  if (winner !== -1) {
    state = 'over';
    say(winner === me ? 'You win! 🏆' : 'Friend wins! 🏆');
    return;
  }
  const point = scorer(played.after);
  if (point !== null) say(point === me ? 'Your point!' : 'Friend scores!');
  else if (played.after[0].off) say('Both fell! No point.');
  state = 'waiting';
  timer = setTimeout(
    () => {
      pens = nextPens(played);
      falling = [0, 0];
      turn = me;
      styles[me] = saved.pen;
      startTurn();
      draw();
    },
    played.after.some((pen) => pen.off) ? 1500 : 300,
  );
}

/** Opens the turn in the address, if there is one. */
function openLink(): boolean {
  if (!location.hash.startsWith(LINK)) return false;
  let code = location.hash.slice(LINK.length);
  let played = decode(code);
  clearTimeout(timer);
  setMode('link');
  if (!played) {
    newGame();
    say('That link is broken. New game!');
    return true;
  }
  // Already answered here: show that shot again instead of allowing a second try.
  const answer = saved.turns.find(([opened]) => opened === code)?.[1];
  const answered = answer && decode(answer);
  if (answered) {
    [code, played] = [answer, answered];
    history.replaceState(null, '', LINK + code);
  }
  const mine = saved.turns.some(([, sent]) => sent === code);
  me = mine ? played.shooter : played.shooter === 0 ? 1 : 0;
  aim = pull = sending = replay = null;
  styles = [...played.styles];
  find('send').hidden = true;
  showStreak();
  if (mine) {
    pens = played.after;
    falling = pens.map((pen) => Number(pen.off));
    scores = [...played.scores];
    turn = me;
    offer(code, played);
  } else {
    const shown = played;
    pens = [{ ...shown.before[0] }, { ...shown.before[1] }];
    falling = [0, 0];
    scores = scoresBefore(shown);
    turn = shown.shooter;
    state = 'waiting';
    say("Your friend's shot…");
    canvas.scrollIntoView({ block: 'end' });
    timer = setTimeout(() => {
      state = 'aim';
      aim = shown.shot;
      replay = shown;
      draw();
      timer = setTimeout(() => shoot(shown.shot), 700);
    }, 900);
  }
  showScores();
  draw();
  return true;
}

function shoot(shot: Shot) {
  aim = pull = null;
  if (mode === 'link' && !replay) {
    const exact = rounded(pens, shot);
    ({ pens, shot } = exact);
    sending = { before: [{ ...pens[0] }, { ...pens[1] }], shot };
  }
  flick(pens[turn], shot);
  tap(60, 0.7);
  state = 'moving';
  say('');
  run();
}

function settle() {
  if (sending) return finishOwnShot(sending);
  if (replay) {
    pens = [{ ...replay.after[0] }, { ...replay.after[1] }];
    falling = pens.map((pen) => Number(pen.off));
    return finishReplay(replay);
  }
  const [a, b] = pens;
  if (!a.off && !b.off) {
    turn = turn === 0 ? 1 : 0;
    return startTurn();
  }
  if (a.off && b.off) {
    say('Both fell! No point.');
  } else {
    const winner = a.off ? 1 : 0;
    scores[winner]++;
    showScores();
    const name = names()[winner];
    if (scores[winner] === WIN) {
      state = 'over';
      countGame(winner === 0);
      return say(name === 'You' ? 'You win! 🏆' : `${name} wins! 🏆`);
    }
    say(name === 'You' ? 'Your point!' : `${name} scores!`);
  }
  state = 'waiting';
  starter = starter === 0 ? 1 : 0;
  timer = setTimeout(startRound, 1500);
}

function run() {
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function frame(now: number) {
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state === 'moving') {
    const before = pens.map((pen) => pen.off);
    const hit = advance(pens, desk, seconds);
    if (hit > 4) tap(hit);
    if (pens.some((pen, i) => pen.off && !before[i])) tap(40, 0.35);
  }
  pens.forEach((pen, i) => {
    if (!pen.off || falling[i] >= 1) return;
    falling[i] = Math.min(1, falling[i] + seconds * 2.5);
    pen.x += pen.vx * seconds * 0.5;
    pen.y += pen.vy * seconds * 0.5;
    pen.angle += pen.spin * seconds;
  });
  const busy = pens.some((pen, i) => isMoving(pen) || (pen.off && falling[i] < 1));
  if (state === 'moving' && !busy) settle();
  draw();
  if (busy || state === 'moving') requestAnimationFrame(frame);
  else running = false;
}

// Drawing
const COLORS = [
  { body: '#f7f8fb', ink: '#1e5bd6' },
  { body: '#fff3f0', ink: '#d32f2f' },
];

function drawDesk() {
  const [width, height] = tall ? [desk.height, desk.width] : [desk.width, desk.height];
  context.fillStyle = '#5b3a24';
  context.fillRect(-EDGE, -EDGE, width + EDGE * 2, height + EDGE * 2);
  context.fillStyle = 'rgb(0 0 0 / 0.35)';
  context.fillRect(1.5, 2.5, width, height);
  context.fillStyle = '#c98f55';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgb(110 62 24 / 0.22)';
  context.lineWidth = 0.5;
  for (let y = 5; y < height; y += 6) {
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(width * 0.3, y + 3 * Math.sin(y), width * 0.6, y - 3 * Math.cos(y), width, y + Math.sin(y * 2));
    context.stroke();
  }
  // Scratched into the wood, as on any school desk
  context.save();
  context.fillStyle = 'rgb(80 42 14 / 0.35)';
  context.font = '7px Pangolin, sans-serif';
  context.translate(width - 44, height - 6);
  context.rotate(-0.08);
  context.fillText('Tirth ♥ code', 0, 0);
  context.restore();
}

function drawPen(index: number) {
  const pen = pens[index];
  if (falling[index] >= 1) return;
  const { body, ink } = COLORS[index];
  context.save();
  context.translate(pen.x, pen.y);
  context.rotate(pen.angle);
  context.scale(1 - falling[index] * 0.6, 1 - falling[index] * 0.6);
  context.globalAlpha = 1 - falling[index];
  const part = (color: string, x: number, y: number, w: number, h: number, r = 0) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, w, h, r);
    context.fill();
  };
  const tip = (color: string, from: number, half: number, to = HALF) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(from, -half);
    context.lineTo(to, 0);
    context.lineTo(from, half);
    context.fill();
  };
  part('rgb(0 0 0 / 0.28)', -HALF + 0.6, -RADIUS + 1.4, HALF * 2, RADIUS * 2, 1.5);
  if (styles[index] === 1) {
    // Gel pen: clear barrel with the refill showing
    tip('#c9ccd3', HALF - 5, 1.5);
    part('#e9eef6', -HALF + 1, -RADIUS, HALF * 2 - 6, RADIUS * 2, 0.8);
    part(ink, -HALF + 13, -0.8, HALF * 2 - 19, 1.6, 0.6);
    part(ink, HALF - 14, -RADIUS - 0.2, 9, RADIUS * 2 + 0.4, 0.8);
    part(ink, -HALF, -RADIUS, 4, RADIUS * 2, 1);
    part(ink, -HALF + 3, -RADIUS - 0.7, 12, 1.3, 0.5);
    part('rgb(255 255 255 / 0.8)', -HALF + 5, 0.9, 20, 0.6, 0.3);
  } else if (styles[index] === 2) {
    // Fountain pen: dark lacquer, gold rings and nib
    tip('#d9a833', HALF - 8, 1.7);
    part('#5b4210', HALF - 6, -0.15, 5, 0.3);
    part('#20222b', HALF - 13, -1.9, 6, 3.8, 0.5);
    part(ink, -HALF, -RADIUS - 0.1, HALF * 2 - 12, RADIUS * 2 + 0.2, 1.8);
    part('#e3b745', -HALF + 16, -RADIUS - 0.2, 1.6, RADIUS * 2 + 0.4);
    part('#e3b745', HALF - 13.5, -RADIUS, 1.1, RADIUS * 2);
    part('#e3b745', -HALF + 2, -0.5, 13, 1, 0.5);
    part('rgb(255 255 255 / 0.35)', -HALF + 18.5, -RADIUS + 0.8, 7, 0.7, 0.3);
  } else if (styles[index] === 3) {
    // The striped pencil from the home page
    tip('#d08a63', HALF - 8, RADIUS);
    tip('#141519', HALF - 2.6, 0.8);
    part('#141519', -HALF, -RADIUS, HALF * 2 - 8, RADIUS * 2, 0.5);
    part(ink, -HALF + 6, -1.6, HALF * 2 - 14, 0.9);
    part(ink, -HALF + 6, 0.7, HALF * 2 - 14, 0.9);
    part('#fff', -HALF + 4.6, -RADIUS, 1.4, RADIUS * 2);
    part(ink, -HALF, -RADIUS, 4.6, RADIUS * 2, 0.8);
  } else {
    tip('#c9ccd3', HALF - 5, 1.6);
    part(body, -HALF + 1, -RADIUS, HALF * 2 - 6, RADIUS * 2, 0.8);
    part(ink, HALF - 11, -RADIUS, 6, RADIUS * 2, 0.6);
    part(ink, -HALF, -RADIUS - 0.2, 15, RADIUS * 2 + 0.4, 1);
    part('rgb(255 255 255 / 0.55)', -HALF + 2, -0.6, 11.5, 1.2, 0.6);
    part('rgb(255 255 255 / 0.7)', -HALF + 15.5, -RADIUS + 0.7, 13, 0.7, 0.3);
  }
  context.restore();
}

function drawAim() {
  if (!aim || state !== 'aim') return;
  const from = pointOn(pens[turn], aim.grip);
  const length = 8 + aim.power * 30;
  context.save();
  context.translate(from.x, from.y);
  context.rotate(aim.direction);
  context.strokeStyle = context.fillStyle = `hsl(${110 - aim.power * 110} 85% 32%)`;
  context.lineWidth = 1.4;
  context.lineCap = 'round';
  context.setLineDash([2.5, 2.5]);
  context.beginPath();
  context.moveTo(4, 0);
  context.lineTo(length, 0);
  context.stroke();
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(length + 5, 0);
  context.lineTo(length, -3);
  context.lineTo(length, 3);
  context.fill();
  context.beginPath();
  context.arc(0, 0, 1.6, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function draw() {
  context.setTransform(scale, 0, 0, scale, EDGE * scale, EDGE * scale);
  drawDesk();
  if (tall) context.setTransform(0, -scale, scale, 0, EDGE * scale, (desk.width + EDGE) * scale);
  if (state === 'aim' && !computerPlays() && !replay) {
    context.save();
    context.translate(pens[turn].x, pens[turn].y);
    context.rotate(pens[turn].angle);
    context.strokeStyle = 'rgb(255 255 255 / 0.75)';
    context.lineWidth = 0.8;
    context.beginPath();
    context.roundRect(-HALF - 2.5, -RADIUS - 2.5, HALF * 2 + 5, RADIUS * 2 + 5, 5);
    context.stroke();
    context.restore();
  }
  drawPen(0);
  drawPen(1);
  drawAim();
}

function resize() {
  tall = canvas.clientWidth < 560;
  const [width, height] = tall ? [desk.height, desk.width] : [desk.width, desk.height];
  canvas.style.aspectRatio = `${width + EDGE * 2} / ${height + EDGE * 2}`;
  const ratio = Math.min(devicePixelRatio || 1, 3);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  scale = canvas.width / (width + EDGE * 2);
  draw();
}

// Pulling back with a finger or mouse
const toDesk = (event: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  const unit = ((tall ? desk.height : desk.width) + EDGE * 2) / box.width;
  const x = (event.clientX - box.left) * unit - EDGE;
  const y = (event.clientY - box.top) * unit - EDGE;
  return tall ? { x: desk.width - y, y: x } : { x, y };
};

canvas.addEventListener('pointerdown', (event) => {
  if (state !== 'aim' || computerPlays() || replay || pull || event.button !== 0) return;
  const { x, y } = toDesk(event);
  const { t, distance } = closest(pens[turn], x, y);
  if (distance > (event.pointerType === 'mouse' ? 7 : 13)) return;
  pull = { id: event.pointerId, grip: t };
  aim = null;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (!pull || event.pointerId !== pull.id) return;
  const { x, y } = toDesk(event);
  const from = pointOn(pens[turn], pull.grip);
  const distance = Math.hypot(from.x - x, from.y - y);
  aim =
    distance < 5
      ? null // too close: letting go here cancels
      : { grip: pull.grip, direction: Math.atan2(from.y - y, from.x - x), power: Math.min(1, distance / PULL) };
  draw();
});
canvas.addEventListener('pointerup', (event) => {
  if (!pull || event.pointerId !== pull.id) return;
  pull = null;
  if (aim) shoot(aim);
});
canvas.addEventListener('pointercancel', () => {
  aim = pull = null;
  draw();
});

canvas.addEventListener('keydown', (event) => {
  if (state !== 'aim' || computerPlays() || replay || pull) return;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const me = pens[turn];
  const them = pens[turn === 0 ? 1 : 0];
  aim ??= { grip: 0, direction: Math.atan2(them.y - me.y, them.x - me.x), power: 0.6 };
  if (event.key === 'ArrowLeft') aim.direction -= 0.06;
  if (event.key === 'ArrowRight') aim.direction += 0.06;
  if (event.key === 'ArrowUp') aim.power = Math.min(1, aim.power + 0.05);
  if (event.key === 'ArrowDown') aim.power = Math.max(0.1, aim.power - 0.05);
  if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) return shoot(aim);
  draw();
});

// Buttons
modes.forEach((button) =>
  button.addEventListener('click', () => {
    setMode(button.dataset.mode!);
    newGame();
  }),
);
const penButtons = document.querySelectorAll<HTMLElement>('[data-pen]');
const showPen = () => penButtons.forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.pen) === saved.pen)));
penButtons.forEach((button) =>
  button.addEventListener('click', () => {
    saved.pen = Number(button.dataset.pen);
    save();
    showPen();
    if (find('send').hidden) styles[mode === 'link' ? me : 0] = saved.pen; // a sent turn keeps its pen
    draw();
  }),
);
find('restart').addEventListener('click', newGame);
find('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  find('sound').setAttribute('aria-pressed', String(soundOn));
});

new ResizeObserver(resize).observe(canvas.parentElement!);
void document.fonts?.ready.then(draw);
addEventListener('hashchange', openLink);
showPen();
resize();
if (!openLink()) newGame();
