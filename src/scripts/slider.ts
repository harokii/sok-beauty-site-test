const slider = document.querySelector('.slider')!;
const track = slider.querySelector<HTMLElement>('.track')!;
const count = track.children.length;

function step(by: number) {
  const next = (Math.round(track.scrollLeft / track.clientWidth) + by + count) % count;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollTo({ left: next * track.clientWidth, behavior: still ? 'auto' : 'smooth' });
}

const dots = slider.querySelectorAll('.dots i');
track.addEventListener('scroll', () => {
  const current = Math.round(track.scrollLeft / track.clientWidth);
  dots.forEach((dot, i) => dot.classList.toggle('on', i === current));
}, { passive: true });

slider.querySelector('.prev')!.addEventListener('click', () => step(-1));
slider.querySelector('.next')!.addEventListener('click', () => step(1));

export {};
