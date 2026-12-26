import { startBook } from './book';
import { startCards } from './cards';
import { startSketch } from './sketch';

const video = document.querySelector<HTMLVideoElement>('.cinema video')!;
const artDialog = document.querySelector<HTMLDialogElement>('#art-video')!;
const artDialogVideo = artDialog.querySelector('video')!;

// Theme
document.querySelectorAll('[data-theme-toggle]').forEach((button) =>
  button.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = theme === 'dark' ? '#171923' : '#F3EEFB';
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Private browsing: the theme still changes for this page.
    }
  }),
);

// Dialogs
document.querySelectorAll<HTMLElement>('[data-open]').forEach((button) =>
  button.addEventListener('click', () => {
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((dialog) => dialog.close());
    document.querySelector<HTMLDialogElement>(`#${button.dataset.open}`)!.showModal();
    if (button.dataset.open === 'art-video') void artDialogVideo.play().catch(() => {});
  }),
);
document.querySelectorAll<HTMLDialogElement>('dialog').forEach((dialog) =>
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }),
);
artDialog.addEventListener('close', () => artDialogVideo.pause());

// Pages
const cards = startCards(document.querySelector<HTMLElement>('.cards')!);
const sketch = startSketch(document.querySelector<HTMLCanvasElement>('#sketch')!);

startBook(document.querySelector<HTMLElement>('.book')!, (sheet) => {
  cards.setActive(sheet.contains(cards.element));
  if (!sheet.contains(video)) video.pause();
  if (sheet.contains(sketch.canvas)) sketch.resize();
});

document.querySelector('#play-art')!.addEventListener('click', (event) => {
  (event.currentTarget as HTMLElement).hidden = true;
  video.hidden = false;
  void video.play().catch(() => {});
});

// Waving tab title
const titles = [
  '👋 Tirth Patel | Software Engineer, Photographer & Artist',
  'Tirth 👋 Patel | Software Engineer, Photographer & Artist',
  'Tirth Patel 👋 | Software Engineer, Photographer & Artist',
];
let title = 0;
setInterval(() => {
  document.title = titles[title++ % titles.length];
}, 700);
