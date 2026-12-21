// Карта Google ставит cookie, поэтому загружается только по просьбе посетителя.
const box = document.querySelector<HTMLElement>('#contacts .map')!;

box.querySelector('button')!.addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = box.dataset.src!;
  frame.title = box.dataset.title!;
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  box.replaceChildren(frame);
  frame.focus();
});

export {};
