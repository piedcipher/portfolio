interface Stroke {
  tool: string;
  color: string;
  points: [number, number][];
}

const WIDTHS: Record<string, number> = { pen: 4, brush: 10, eraser: 24 };

export function startSketch(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!;
  const button = (id: string) => document.querySelector<HTMLButtonElement>(`#${id}`)!;
  const tools = document.querySelectorAll<HTMLElement>('[data-tool]');
  let strokes: Stroke[] = [];
  let undone: Stroke[] = [];
  let active: Stroke | null = null;
  let tool = 'pen';

  const paint = ({ tool, color, points }: Stroke) => {
    context.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    context.strokeStyle = color;
    context.lineWidth = WIDTHS[tool];
    context.lineCap = context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(...points[0]);
    // A single tap still leaves a dot, because the line caps are round.
    for (const point of points.length > 1 ? points.slice(1) : points) context.lineTo(...point);
    context.stroke();
  };

  const update = () => {
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.restore();
    strokes.forEach(paint);
    if (active) paint(active);
    button('undo').disabled = button('clear').disabled = button('save').disabled = !strokes.length;
    button('redo').disabled = !undone.length;
  };

  const resize = () => {
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    update();
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (active || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    undone = [];
    active = { tool, color: getComputedStyle(canvas).color, points: [[event.offsetX, event.offsetY]] };
    update();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!active || !event.isPrimary) return;
    active.points.push([event.offsetX, event.offsetY]);
    update();
  });
  const finish = () => {
    if (active) strokes.push(active);
    active = null;
    update();
  };
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);

  button('undo').addEventListener('click', () => {
    undone.push(...strokes.splice(-1));
    update();
  });
  button('redo').addEventListener('click', () => {
    strokes.push(...undone.splice(-1));
    update();
  });
  button('clear').addEventListener('click', () => {
    strokes = [];
    undone = [];
    update();
  });
  button('save').addEventListener('click', () => {
    // The drawing itself is see-through, so put it on paper first.
    const page = document.createElement('canvas');
    page.width = canvas.width;
    page.height = canvas.height;
    const paper = page.getContext('2d')!;
    paper.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--card');
    paper.fillRect(0, 0, page.width, page.height);
    paper.drawImage(canvas, 0, 0);
    page.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'rough.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  });
  tools.forEach((element) =>
    element.addEventListener('click', () => {
      tool = element.dataset.tool!;
      tools.forEach((other) => other.setAttribute('aria-pressed', String(other === element)));
    }),
  );
  addEventListener('resize', resize);

  return { canvas, resize };
}
