const DURATION = 550;
const NOT_DRAGGABLE = 'a, button, summary, canvas, video, .cards';
// With a mouse, dragging over text selects it instead of turning the page.
const TEXT = '.note, h1, h2, .tagline, .about';

/** A stack of full-screen sheets that turn like notebook pages. */
export function startBook(book: HTMLElement, onChange: (sheet: HTMLElement) => void) {
  const sheets = [...book.querySelectorAll<HTMLElement>('.sheet')];
  const fold = book.querySelector<HTMLElement>('.fold')!;
  const back = book.querySelector<HTMLButtonElement>('.back')!;
  const next = book.querySelector<HTMLButtonElement>('.next')!;
  const dots = [...book.querySelectorAll<HTMLElement>('.dots button')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let turning = false;
  let sound: HTMLAudioElement | undefined;

  const mark = (index: number) => {
    back.disabled = index === 0;
    next.disabled = index === sheets.length - 1;
    dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'page') : dot.removeAttribute('aria-current')));
  };

  const show = (index: number) => {
    current = index;
    sheets.forEach((sheet, i) => {
      sheet.classList.toggle('active', i === index);
      sheet.classList.remove('under');
      sheet.style.clipPath = '';
      sheet.inert = i !== index;
    });
    fold.hidden = true;
    mark(index);
    onChange(sheets[index]);
  };

  /** Draws `top` turned by `progress` (0 = flat, 1 = gone) with `under` showing behind it. */
  const draw = (top: HTMLElement, under: HTMLElement, progress: number) => {
    const width = book.clientWidth;
    const edge = width * (1 - progress);
    const flap = Math.min(width * progress, width * 0.22);
    under.classList.add('under');
    top.classList.add('active');
    under.classList.remove('active');
    top.style.clipPath = `inset(0 ${progress * 100}% 0 0)`;
    fold.hidden = false;
    fold.style.width = `${flap}px`;
    fold.style.transform = `translateX(${edge - flap}px)`;
  };

  const playSound = () => {
    sound ??= new Audio('/assets/assets/page_flip.mp3');
    sound.currentTime = 0;
    void sound.play().catch(() => {});
  };

  const settle = (top: HTMLElement, under: HTMLElement, from: number, to: number, index: number) => {
    turning = true;
    const start = performance.now();
    const time = DURATION * Math.max(0.35, Math.abs(to - from));
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      draw(top, under, from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) return requestAnimationFrame(frame);
      turning = false;
      show(index);
    };
    requestAnimationFrame(frame);
  };

  const turnTo = (target: number) => {
    if (turning || drag?.step || target === current || !sheets[target]) return;
    playSound();
    if (reducedMotion.matches) return show(target);
    if (target > current) settle(sheets[current], sheets[target], 0, 1, target);
    else settle(sheets[target], sheets[current], 1, 0, target);
  };

  back.addEventListener('click', () => turnTo(current - 1));
  next.addEventListener('click', () => turnTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => turnTo(i)));

  addEventListener('keydown', (event) => {
    if (document.querySelector('dialog[open]') || (event.target as HTMLElement).closest?.('video')) return;
    if (event.key === 'ArrowRight') turnTo(current + 1);
    if (event.key === 'ArrowLeft') turnTo(current - 1);
  });

  // Dragging
  let drag: { id: number; x: number; y: number; step: 0 | 1 | -1; progress: number; dx: number } | null = null;

  book.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement;
    if (turning || drag || event.button !== 0 || target.closest('.more')) return;
    // A finger can start turning the page on a stuck note; a tap still opens it.
    const swipe = event.pointerType === 'touch' && target.closest('.stuck');
    if (!swipe && target.closest(NOT_DRAGGABLE)) return;
    if (event.pointerType === 'mouse' && target.closest(TEXT)) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, step: 0, progress: 0, dx: 0 };
  });

  book.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.step) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
      const step = dx < 0 ? 1 : -1;
      if (!sheets[current + step]) return;
      drag.step = step;
      book.setPointerCapture(event.pointerId);
      getSelection()?.removeAllRanges();
      playSound();
    }
    drag.dx = dx;
    const moved = Math.min(1, Math.max(0, (-dx * drag.step) / book.clientWidth));
    drag.progress = drag.step === 1 ? moved : 1 - moved;
    if (reducedMotion.matches) return;
    const other = sheets[current + drag.step];
    if (drag.step === 1) draw(sheets[current], other, drag.progress);
    else draw(other, sheets[current], drag.progress);
  });

  const release = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { step, progress, dx } = drag;
    drag = null;
    if (!step) return;
    const done = event.type === 'pointerup' && -dx * step > Math.min(120, book.clientWidth * 0.2);
    const index = done ? current + step : current;
    if (reducedMotion.matches) return show(index);
    if (step === 1) settle(sheets[current], sheets[current + 1], progress, done ? 1 : 0, index);
    else settle(sheets[current - 1], sheets[current], progress, done ? 0 : 1, index);
  };
  book.addEventListener('pointerup', release);
  book.addEventListener('pointercancel', release);

  show(0);
}
