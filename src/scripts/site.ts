import { toast } from './toast';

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
  }),
);
document.querySelectorAll<HTMLDialogElement>('dialog').forEach((dialog) =>
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }),
);

// "More" menus close when you click elsewhere, press Escape or tab away
const moreMenus = document.querySelectorAll<HTMLDetailsElement>('details.more');
moreMenus.forEach((menu) => {
  addEventListener('pointerdown', (event) => {
    if (!menu.contains(event.target as Node)) menu.open = false;
  });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget as Node)) menu.open = false;
  });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary')!.focus();
  });
});

// Copy buttons
document.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) =>
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy!);
      toast(button.dataset.copied ?? 'Link copied to clipboard.');
    } catch {
      toast('Could not copy the link.');
    }
  }),
);

// Offline support
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

// An animated emoji at the end of the address. Each frame replaces the current history entry,
// so Back still works, and it never touches a # that is not one of its own frames.
const frames = document.body.dataset.emoji?.split(' ').map((frame) => new URL(`#${frame}`, location.href).hash) ?? [];
if (frames.length && (!location.hash || frames.includes(location.hash))) {
  const show = (frame: string) => history.replaceState(history.state, '', frame);
  show(frames[0]);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Safari allows 100 address changes in 30 seconds, so keep this well under that.
    setInterval(() => {
      const current = frames.indexOf(location.hash);
      if (!document.hidden && current !== -1) show(frames[(current + 1) % frames.length]);
    }, 600);
  }
}
