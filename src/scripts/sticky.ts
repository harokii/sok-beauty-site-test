const button = document.querySelector('.sticky-book')!;
const booking = document.querySelector('#booking .side')!;

new IntersectionObserver(([entry]) => {
  button.classList.toggle('is-away', entry.isIntersecting);
}).observe(booking);

export {};
