import { orbits } from '../lib/orbits';

const PERIOD = 48_000;
const CENTER = 22;

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const rings = find<HTMLCanvasElement>('rings');
const glow = find<HTMLCanvasElement>('glow');
const context = rings.getContext('2d')!;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-orbit]');
const visited = new Set([4]);
let selected = 4;

function select(index: number) {
  selected = index;
  visited.add(index);
  const { emoji, name, hindi, note } = orbits[index];
  find('orbit-name').textContent = `${emoji}  ${name} · ${hindi}`;
  find('orbit-note').textContent = note;
  find('progress').textContent =
    visited.size === orbits.length ? 'All five orbits explored!' : `${visited.size} of ${orbits.length} orbits explored`;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  if (reducedMotion.matches) draw(0);
}

buttons.forEach((button) => button.addEventListener('click', () => select(Number(button.dataset.orbit))));

rings.addEventListener('click', (event) => {
  const size = rings.clientWidth;
  const distance = Math.hypot(event.offsetX - size / 2, event.offsetY - size / 2);
  if (distance <= CENTER) return select(4);
  const gaps = orbits.slice(0, 4).map((orbit) => Math.abs(distance - (size / 2 - CENTER) * orbit.scale));
  const closest = gaps.indexOf(Math.min(...gaps));
  if (gaps[closest] <= 22) select(closest);
});

function drawRings(progress: number) {
  const size = rings.clientWidth;
  const center = size / 2;
  const circle = (x: number, y: number, radius: number) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
  };
  context.clearRect(0, 0, size, size);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '20px sans-serif';
  orbits.slice(0, 4).forEach((orbit, i) => {
    const radius = (center - CENTER) * orbit.scale;
    context.strokeStyle = `rgb(255 255 255 / ${i === selected ? 1 : 0.5})`;
    context.lineWidth = i === selected ? 3 : 1.5;
    circle(center, center, radius);
    context.stroke();

    const angle = progress * Math.PI * 2 * orbit.speed;
    const x = center + Math.sin(angle) * radius;
    const y = center - Math.cos(angle) * radius;
    circle(x, y, 19);
    context.fillStyle = '#332460';
    context.fill();
    context.strokeStyle = '#fff';
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = '#fff';
    context.fillText(orbit.emoji, x, y + 1);
  });
  context.strokeStyle = '#fff';
  context.lineWidth = selected === 4 ? 3 : 1.5;
  circle(center, center, CENTER);
  context.stroke();
}

/** The blue glow, with a small lit orange sphere at its center. */
const FRAGMENT = `
precision highp float;
uniform float uPixels, uSize, uTime;

void main() {
  vec2 p = gl_FragCoord.xy / uPixels - 0.5;
  float glow = exp(-length(p) * 6.0) * (0.25 + 0.05 * sin(uTime));
  vec4 color = vec4(vec3(0.35, 0.65, 1.0) * glow, glow);

  vec2 s = p * uSize / 18.8;
  float r = length(s);
  if (r < 1.1) {
    vec3 normal = vec3(s, sqrt(max(0.0, 1.0 - r * r)));
    vec3 light = normalize(vec3(-0.4, 0.7, 0.8));
    float diffuse = max(dot(normal, light), 0.0);
    float shine = pow(max(dot(normal, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 40.0);
    vec3 sphere = vec3(1.0, 0.55, 0.12) * (0.2 + 0.6 * diffuse) + vec3(0.45, 0.13, 0.01) + shine * 0.5;
    color = mix(color, vec4(min(sphere, 1.0), 1.0), smoothstep(1.03, 0.97, r));
  }
  gl_FragColor = color;
}`;

function startGlow(): ((time: number) => void) | null {
  const gl = glow.getContext('webgl');
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Could not start the orbit glow:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [pixels, size, time] = [uniform('uPixels'), uniform('uSize'), uniform('uTime')];
  return (value) => {
    gl.viewport(0, 0, glow.width, glow.height);
    gl.uniform1f(pixels, glow.width);
    gl.uniform1f(size, glow.clientWidth);
    gl.uniform1f(time, value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

const drawGlow = startGlow();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function draw(progress: number) {
  drawGlow?.(progress * Math.PI * 2);
  drawRings(progress);
}

function resize() {
  const ratio = devicePixelRatio || 1;
  for (const canvas of [rings, glow]) canvas.width = canvas.height = Math.round(canvas.clientWidth * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (reducedMotion.matches) draw(0);
}

function frame(now: number) {
  if (reducedMotion.matches) return draw(0);
  draw((now % PERIOD) / PERIOD);
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
reducedMotion.addEventListener('change', () => requestAnimationFrame(frame));
resize();
requestAnimationFrame(frame);
