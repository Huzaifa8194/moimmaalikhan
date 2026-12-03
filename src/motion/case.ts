// Case pages: a chapter meter (raw input → ambiguity → states → confidence). The current chapter
// is resolved (wide); the others stay squeezed. The project's states line resolves on scroll.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage } from '../engine';

export function startCase() {
  onPage(() => {
    const meter = document.querySelector<HTMLElement>('[data-meter]');
    const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
    if (!meter || !chapters.length) return;
    const items = [...meter.querySelectorAll<HTMLElement>('[data-meter-item]')];
    const set = (i: number) => items.forEach((it, n) => {
      it.classList.toggle('is-active', n === i);
      it.classList.toggle('is-past', n < i);
      if (n === i) it.setAttribute('aria-current', 'step'); else it.removeAttribute('aria-current');
    });
    const sts = chapters.map((ch, i) => ScrollTrigger.create({
      trigger: ch, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => { if (s.isActive) set(i); },
    }));
    const show = ScrollTrigger.create({
      trigger: chapters[0], endTrigger: chapters[chapters.length - 1], start: 'top 80%', end: 'bottom 40%',
      onToggle: (s) => meter.classList.toggle('is-on', s.isActive),
    });
    return () => { sts.forEach((s) => s.kill()); show.kill(); };
  });
}
