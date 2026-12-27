import { advance, chooseShot, closest, flick, HALF, isMoving, pointOn, RADIUS, setUp, type Desk, type Pens, type Shot } from '../lib/pen-fight';

const WIN = 3;
const PULL = 42; // how far to pull back for full power
const EDGE = 9; // space around the desk, where fallen pens are seen dropping

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = find<HTMLCanvasElement>('desk');
const context = canvas.getContext('2d')!;
const modes = document.querySelectorAll<HTMLElement>('[data-mode]');

let desk: Desk = { width: 160, height: 96 };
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

// Turns and scores
const names = () => (mode === 'friend' ? ['Blue', 'Red'] : ['You', 'Computer']);
const computerPlays = () => mode !== 'friend' && turn === 1;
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

function startRound() {
  pens = setUp(desk);
  falling = [0, 0];
  turn = starter;
  startTurn();
  draw();
}

function newGame() {
  clearTimeout(timer);
  scores = [0, 0];
  starter = 0;
  showScores();
  startRound();
}

function shoot(shot: Shot) {
  aim = pull = null;
  flick(pens[turn], shot);
  tap(60, 0.7);
  state = 'moving';
  say('');
  run();
}

function settle() {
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
  const { width, height } = desk;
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
  part('rgb(0 0 0 / 0.28)', -HALF + 0.6, -RADIUS + 1.4, HALF * 2, RADIUS * 2, 1.5);
  context.fillStyle = '#c9ccd3';
  context.beginPath();
  context.moveTo(HALF - 5, -1.6);
  context.lineTo(HALF, 0);
  context.lineTo(HALF - 5, 1.6);
  context.fill();
  part(body, -HALF + 1, -RADIUS, HALF * 2 - 6, RADIUS * 2, 0.8);
  part(ink, HALF - 11, -RADIUS, 6, RADIUS * 2, 0.6);
  part(ink, -HALF, -RADIUS - 0.2, 15, RADIUS * 2 + 0.4, 1);
  part('rgb(255 255 255 / 0.55)', -HALF + 2, -0.6, 11.5, 1.2, 0.6);
  part('rgb(255 255 255 / 0.7)', -HALF + 15.5, -RADIUS + 0.7, 13, 0.7, 0.3);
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
  if (state === 'aim' && !computerPlays()) {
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
  const tall = canvas.clientWidth < 560;
  const next = tall ? { width: 96, height: 160 } : { width: 160, height: 96 };
  const turned = next.width !== desk.width;
  desk = next;
  canvas.style.aspectRatio = `${desk.width + EDGE * 2} / ${desk.height + EDGE * 2}`;
  const ratio = Math.min(devicePixelRatio || 1, 3);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  scale = canvas.width / (desk.width + EDGE * 2);
  if (turned) newGame(); // the desk changed shape, so the pens need new places
  else draw();
}

// Pulling back with a finger or mouse
const toDesk = (event: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  const unit = (desk.width + EDGE * 2) / box.width;
  return { x: (event.clientX - box.left) * unit - EDGE, y: (event.clientY - box.top) * unit - EDGE };
};

canvas.addEventListener('pointerdown', (event) => {
  if (state !== 'aim' || computerPlays() || pull || event.button !== 0) return;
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
  if (state !== 'aim' || computerPlays() || pull) return;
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
    mode = button.dataset.mode!;
    modes.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    newGame();
  }),
);
find('restart').addEventListener('click', newGame);
find('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  find('sound').setAttribute('aria-pressed', String(soundOn));
});

new ResizeObserver(resize).observe(canvas.parentElement!);
void document.fonts?.ready.then(draw);
resize();
newGame();
