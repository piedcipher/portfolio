let timer: ReturnType<typeof setTimeout>;

export function toast(message: string) {
  const element = document.getElementById('toast')!;
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => element.classList.remove('show'), 3000);
}
