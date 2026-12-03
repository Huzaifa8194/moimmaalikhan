// 404: her original "tap to crush" pineapple, kept as the unclassified object on the empty state.
import { gsap } from 'gsap';
import { isTouch, onPage, prefersReducedMotion } from '../engine';

export function startCrush() {
  onPage(() => {
    const stage = document.querySelector<HTMLElement>('[data-crush]');
    if (!stage) return;
    const btn = stage.querySelector<HTMLButtonElement>('[data-crush-target]')!;
    const fruit = stage.querySelector<HTMLElement>('.fruit')!;
    const hammer = stage.querySelector<HTMLElement>('.hammer');
    const count = document.querySelector<HTMLElement>('[data-crush-count]');
    const label = document.querySelector<HTMLElement>('[data-crush-label]');
    const juice = [...stage.querySelectorAll<HTMLElement>('.juice i')];
    const reduced = prefersReducedMotion();
    let hits = 0;
    const offs: (() => void)[] = [];

    if (hammer && !isTouch() && !reduced) {
      const x = gsap.quickTo(hammer, 'x', { duration: 0.25, ease: 'power3.out' });
      const y = gsap.quickTo(hammer, 'y', { duration: 0.25, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        x(e.clientX - r.left + 18); y(e.clientY - r.top - 70);
        hammer.classList.add('is-on');
      };
      const out = () => hammer.classList.remove('is-on');
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerleave', out);
      offs.push(() => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', out); });
    }

    const hit = () => {
      hits++;
      if (count) count.textContent = String(hits).padStart(2, '0');
      const flat = Math.min(hits, 4);
      if (hammer && !reduced) gsap.fromTo(hammer, { rotate: 0 }, { rotate: -38, duration: 0.08, yoyo: true, repeat: 1, ease: 'power2.out' });
      if (!reduced) {
        gsap.timeline()
          .to(fruit, { scaleY: 0.55 - flat * 0.08, scaleX: 1.25 + flat * 0.08, duration: 0.08, ease: 'power2.out' })
          .to(fruit, { scaleY: Math.max(0.2, 1 - flat * 0.2), scaleX: 1 + flat * 0.12, duration: 0.6, ease: 'elastic.out(1, 0.35)' });
        juice.forEach((j, i) => {
          const a = (i / juice.length) * Math.PI - Math.PI + (Math.random() - 0.5) * 0.5;
          const d = 80 + Math.random() * 120;
          gsap.fromTo(j, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 + 30, scale: 0.2, autoAlpha: 0, duration: 0.7 + Math.random() * 0.3, ease: 'expo.out' });
        });
      } else {
        gsap.set(fruit, { scaleY: Math.max(0.2, 1 - flat * 0.2), scaleX: 1 + flat * 0.12 });
      }
      if (label) label.textContent = hits >= 4 ? 'classified: pineapple, crushed' : 'unclassified object: not a page';
      const nm = btn.querySelector('[data-crush-name]'); if (nm) nm.textContent = hits >= 4 ? 'The pineapple is crushed' : `Crush the pineapple, ${hits} hits so far`;
    };
    btn.addEventListener('click', hit);
    offs.push(() => btn.removeEventListener('click', hit));
    return () => offs.forEach((f) => f());
  });
}
