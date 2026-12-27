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

// An emoji at the end of the address. It replaces the current history entry, so Back still works,
// and it never replaces a # that is already there.
const { emoji } = document.body.dataset;
if (emoji && !location.hash) history.replaceState(history.state, '', `#${emoji}`);
