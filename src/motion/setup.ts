// Global motion, registered once before the first page.
import { gsap } from 'gsap';
import { ease, onLoaderProgress, setLoaderExit, setLoaderFormat, setTransition } from '../engine';
import { lockLabel, lockRect, startLock } from './lock';
import { startHero } from './hero';
import { startWork } from './work';
import { startUI } from './ui';
import { startResolve } from './resolve';
import { startCase } from './case';
import { startCrush } from './crush';
import { startWall } from './wall';

// Remember what was clicked: the transition grows out of the detector's lock on it.
let from: { l: number; t: number; r: number; b: number } | null = null;
let fromLabel = '';
function trackClicks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    const lr = lockRect();
    if (lr) { from = lr; fromLabel = lockLabel(); }
    else {
      const r = a.getBoundingClientRect();
      from = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      fromLabel = a.dataset.lock || (a.textContent || '').trim().toLowerCase();
    }
  }, true);
}

export function setupMotion() {
  startLock();
  startUI();
  startHero();
  startWork();
  startResolve();
  startCase();
  startCrush();
  startWall();
  trackClicks();

  setLoaderFormat((p) => String(Math.round(p)).padStart(3, '0'));

  // The loader spins the web from her mask; progress draws the strands.
  let strands: SVGPathElement[] | null = null;
  onLoaderProgress((p) => {
    strands ??= [...document.querySelectorAll<SVGPathElement>('#loader path')];
    const n = strands.length;
    strands.forEach((s, i) => {
      const local = gsap.utils.clamp(0, 1, p * 1.7 - (i / n) * 0.7);
      s.style.strokeDashoffset = String(1 - local);
    });
  });

  // Exit: the navy field collapses into the mask (navy into navy), revealing the hero underneath.
  setLoaderExit((root) => {
    const mask = document.querySelector<HTMLElement>('[data-mask]');
    let x = innerWidth / 2, y = innerHeight * 0.4;
    if (mask) { const r = mask.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    return gsap.timeline()
      .to(root.querySelector('.loader__meta'), { autoAlpha: 0, duration: 0.25, ease: 'power2.out' })
      .fromTo(root, { clipPath: `circle(${R}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.75, ease: ease.inOut }, 0.05);
  });

  setTransition({
    leave: (c) => {
      const panel = c.querySelector<HTMLElement>('.curtain__panel')!;
      const label = c.querySelector<HTMLElement>('.curtain__label');
      const W = innerWidth, H = innerHeight;
      const f = from ?? { l: W / 2 - 40, t: H / 2 - 20, r: W / 2 + 40, b: H / 2 + 20 };
      if (label) label.textContent = fromLabel ? `resolving: ${fromLabel.split(':').pop()!.trim()}` : 'resolving';
      from = null;
      return gsap.timeline()
        .set(c, { autoAlpha: 1 })
        .set(label, { autoAlpha: 0 })
        .fromTo(panel,
          { clipPath: `inset(${f.t}px ${W - f.r}px ${H - f.b}px ${f.l}px)` },
          { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.8, ease: ease.inOut })
        .to(label, { autoAlpha: 1, duration: 0.2 }, 0.45);
    },
    enter: (c) => {
      const panel = c.querySelector<HTMLElement>('.curtain__panel')!;
      const label = c.querySelector<HTMLElement>('.curtain__label');
      return gsap.timeline()
        .to(label, { autoAlpha: 0, duration: 0.15 })
        .to(panel, { clipPath: `inset(0px 0px ${innerHeight}px 0px)`, duration: 0.85, ease: ease.inOut }, 0.05)
        .set(c, { autoAlpha: 0 });
    },
  });
}
