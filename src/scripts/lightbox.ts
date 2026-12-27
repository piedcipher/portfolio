/** Opens links marked data-lightbox (photos and videos) in a full-screen viewer. */
const dialog = document.querySelector<HTMLDialogElement>('#lightbox')!;
const stage = dialog.querySelector<HTMLElement>('.stage')!;
const caption = dialog.querySelector<HTMLElement>('.caption')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-lightbox]')];
let current = 0;

const visible = () => links.filter((link) => link.offsetParent !== null);

function show(link: HTMLAnchorElement) {
  current = visible().indexOf(link);
  const text = link.dataset.lightbox ?? '';
  const isVideo = link.pathname.endsWith('.mp4');
  const media = document.createElement(isVideo ? 'video' : 'img');
  media.src = link.href;
  if (media instanceof HTMLVideoElement) {
    media.controls = media.loop = media.autoplay = media.playsInline = true;
    media.setAttribute('aria-label', text);
  } else {
    media.alt = text;
  }
  stage.replaceChildren(media);
  caption.textContent = text;
}

function move(step: number) {
  const all = visible();
  show(all[(current + step + all.length) % all.length]);
}

links.forEach((link) =>
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(link);
    dialog.classList.toggle('single', visible().length < 2);
    dialog.showModal();
  }),
);

dialog.querySelector('.previous')!.addEventListener('click', () => move(-1));
dialog.querySelector('.following')!.addEventListener('click', () => move(1));
stage.addEventListener('click', (event) => {
  if (event.target === stage) dialog.close();
});
dialog.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLVideoElement || visible().length < 2) return;
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
// Removing the video also stops its sound and download.
dialog.addEventListener('close', () => stage.replaceChildren());
