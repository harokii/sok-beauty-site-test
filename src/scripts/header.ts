const header = document.querySelector('header.site')!;
const menu = document.querySelector<HTMLDialogElement>('#menu')!;
const burger = header.querySelector<HTMLButtonElement>('.burger')!;

const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 0);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

burger.addEventListener('click', () => {
  menu.showModal();
  burger.setAttribute('aria-expanded', 'true');
});
menu.addEventListener('close', () => burger.setAttribute('aria-expanded', 'false'));
menu.querySelector('.close')!.addEventListener('click', () => menu.close());
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menu.close()));
matchMedia('(min-width: 768px)').addEventListener('change', (e) => e.matches && menu.close());

// Нативный dialog выпускает фокус в панель браузера; держим его внутри меню.
menu.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const items = [...menu.querySelectorAll<HTMLElement>('button, a')];
  const edge = e.shiftKey ? items[0] : items[items.length - 1];
  if (document.activeElement !== edge) return;
  e.preventDefault();
  items[e.shiftKey ? items.length - 1 : 0].focus();
});

// Переключатель языка сохраняет якорь раздела.
document.querySelectorAll<HTMLAnchorElement>('a[data-lang]').forEach((a) => {
  const base = a.href.split('#')[0];
  const sync = () => { a.href = base + location.hash; };
  window.addEventListener('hashchange', sync);
  sync();
});

export {};
