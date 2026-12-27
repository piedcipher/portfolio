import { startBook } from './book';
import { startCards } from './cards';
import { startSketch } from './sketch';

const video = document.querySelector<HTMLVideoElement>('.cinema video')!;
const artDialog = document.querySelector<HTMLDialogElement>('#art-video')!;
const artDialogVideo = artDialog.querySelector('video')!;

document.querySelector('[data-open=art-video]')!.addEventListener('click', () => void artDialogVideo.play().catch(() => {}));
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
