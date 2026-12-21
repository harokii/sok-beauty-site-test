const list = document.querySelector<HTMLElement>('#price-list')!;
const tablist = list.querySelector<HTMLElement>('.tabs')!;
const tabs = [...tablist.querySelectorAll<HTMLButtonElement>('[data-tab]')];
const panels = [...list.querySelectorAll<HTMLElement>('.group')];

function select(direction: string) {
  tabs.forEach((tab) => {
    const active = tab.dataset.tab === direction;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel) => { panel.hidden = panel.dataset.direction !== direction; });
}

// Роли добавляет скрипт: без JavaScript это обычный список со всеми услугами.
tablist.setAttribute('role', 'tablist');
tabs.forEach((tab) => tab.setAttribute('role', 'tab'));
panels.forEach((panel) => {
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', `tab-${panel.dataset.direction}`);
});
select('hair');

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab.dataset.tab!));
  tab.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next.dataset.tab!);
    next.focus();
  });
});

export {};
