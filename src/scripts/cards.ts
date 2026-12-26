/** Art cards that can be thrown aside, and move on by themselves every 3 seconds. */
export function startCards(element: HTMLElement) {
  const art: string[] = JSON.parse(element.dataset.art!);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let card = element.querySelector('img')!;
  let timer: ReturnType<typeof setInterval> | undefined;
  let leaving = false;
  let drag: { x: number; dx: number } | null = null;

  const preload = () => {
    new Image().src = art[(index + 1) % art.length];
  };

  const place = (dx: number) => {
    card.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
  };

  const swipe = async (direction: 1 | -1) => {
    if (leaving) return;
    leaving = true;
    const next = card.cloneNode() as HTMLImageElement;
    next.style.transform = '';
    next.src = art[(index + 1) % art.length];
    element.prepend(next);
    const out = `translateX(${direction * innerWidth}px) rotate(${direction * 25}deg)`;
    await card.animate({ transform: [card.style.transform || 'none', out] }, { duration: reducedMotion.matches ? 0 : 300, easing: 'ease-in' })
      .finished;
    card.remove();
    card = next;
    index = (index + 1) % art.length;
    leaving = false;
    preload();
  };

  element.addEventListener('pointerdown', (event) => {
    if (leaving || event.button !== 0) return;
    drag = { x: event.clientX, dx: 0 };
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener('pointermove', (event) => {
    if (!drag || leaving) return;
    drag.dx = event.clientX - drag.x;
    place(drag.dx);
  });
  const release = () => {
    const dx = drag?.dx ?? 0;
    drag = null;
    if (leaving) return;
    if (Math.abs(dx) > 60) void swipe(dx > 0 ? 1 : -1);
    else place(0);
  };
  element.addEventListener('pointerup', release);
  element.addEventListener('pointercancel', release);

  return {
    element,
    setActive(active: boolean) {
      clearInterval(timer);
      if (!active) return;
      preload();
      if (reducedMotion.matches) return;
      timer = setInterval(() => {
        if (!drag && !document.hidden) void swipe(-1);
      }, 3000);
    },
  };
}
