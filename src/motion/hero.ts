// HERO DRIVER. One variable feeds every concept visual: the scan lens position.
//   lens → reveals the scan layer (edge-detected portrait, outlined name, pineapple web)
//   lens → is the weight that pulls the web strands
//   lens → resolves the letters of her name nearest to it (wdth 50 squeezed → 150 wide)
// With no pointer (touch, or idle 2.5 s) the lens drifts slowly around the mask: the idle state.
import { gsap } from 'gsap';
import { isTouch, onPage, prefersReducedMotion } from '../engine';
import { FRAME, MASK, webPaths } from './web';
import { setLockHome, lockOnto } from './lock';

const clamp = gsap.utils.clamp;

export function startHero() {
  onPage(({ intro }) => {
    const hero = document.querySelector<HTMLElement>('[data-hero]');
    if (!hero) return;
    const mask = hero.querySelector<HTMLElement>('[data-mask]');
    setLockHome(mask);
    if (prefersReducedMotion()) return;

    const frame = hero.querySelector<HTMLElement>('.frame')!;
    const scan = hero.querySelector<HTMLElement>('.scan')!;
    const ring = hero.querySelector<HTMLElement>('.lens-ring')!;
    const webs = [...hero.querySelectorAll<SVGSVGElement>('svg[data-web]')].map((svg) => ({
      s: [...svg.querySelectorAll<SVGPathElement>('.s')],
      r: [...svg.querySelectorAll<SVGPathElement>('.r')],
    }));
    // Letter i of the name, in both copies (solid + outlined scan copy).
    const solid = [...hero.querySelectorAll<HTMLElement>('.name:not(.name--scan) [data-letter]')];
    const outline = [...hero.querySelectorAll<HTMLElement>('.name--scan [data-letter]')];
    const groups = [...hero.querySelectorAll<HTMLElement>('.name:not(.name--scan) .w')].map((w) =>
      [...w.querySelectorAll<HTMLElement>('[data-letter]')].map((l) => solid.indexOf(l)),
    );

    const REST = 106;
    const st = {
      resolve: 0, lensR: 0, x: 0, y: 0, // lens (stage px)
      px: -1, py: -1, lastMove: -10, inside: false,
    };
    const centres: { x: number; y: number }[] = [];
    let box = hero.getBoundingClientRect();
    let fr = frame.getBoundingClientRect();
    const measure = () => {
      box = hero.getBoundingClientRect();
      fr = frame.getBoundingClientRect();
      solid.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        centres[i] = { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
    };
    measure();
    document.fonts.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(hero);

    const maskAt = () => ({ x: fr.left - box.left + fr.width * MASK.x, y: fr.top - box.top + fr.height * MASK.y });
    const start = maskAt();
    st.x = start.x; st.y = start.y;

    const touch = isTouch();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const b = hero.getBoundingClientRect();
      st.px = e.clientX - b.left; st.py = e.clientY - b.top;
      st.lastMove = gsap.ticker.time;
    };
    const onEnter = () => { st.inside = true; };
    const onLeave = () => { st.inside = false; st.lastMove = -10; lockOnto(null); };
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerenter', onEnter);
    hero.addEventListener('pointerleave', onLeave);

    // Intro: the name arrives squeezed (unresolved) and resolves; the web spins outward; the lens opens on the mask.
    solid.concat(outline).forEach((l) => { l.style.fontStretch = '50%'; });
    const allPaths = webs.flatMap((w) => [...w.s, ...w.r]);
    gsap.set(allPaths, { strokeDasharray: 1, strokeDashoffset: 1 });
    intro.to(st, { resolve: 1, duration: 1.6, ease: 'expo.out' }, 0.05);
    intro.to(allPaths, { strokeDashoffset: 0, duration: 1.8, ease: 'expo.out', stagger: { each: 0.012, from: 'start' } }, 0);
    intro.to(st, { lensR: 1, duration: 1.2, ease: 'expo.out' }, 0.35);
    intro.add(() => lockOnto(null), 0.6); // rest the detector on the mask: "face: withheld"
    intro.add(measure, 1.8); // letter centres at their resolved widths

    let lastKey = '';
    const lastS: number[] = [];
    let visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(hero);

    const tick = () => {
      if (!visible) return;
      const t = gsap.ticker.time;
      const dr = gsap.ticker.deltaRatio();
      box = hero.getBoundingClientRect();
      fr = frame.getBoundingClientRect();
      const W = box.width, H = box.height;
      const R = clamp(120, 300, Math.min(W, H) * 0.26);

      // Where the lens wants to be: the pointer, or an idle orbit around the mask.
      const idle = touch || !st.inside || t - st.lastMove > 2.6;
      const m = maskAt();
      let tx: number, ty: number;
      if (idle) {
        tx = m.x + Math.cos(t * 0.31) * W * 0.17 + Math.sin(t * 0.13) * W * 0.04;
        ty = m.y + Math.sin(t * 0.43) * H * 0.16;
      } else { tx = st.px; ty = st.py; }
      const k = 1 - Math.pow(idle ? 0.985 : 0.82, dr);
      st.x += (tx - st.x) * k;
      st.y += (ty - st.y) * k;
      const r = R * st.lensR;

      scan.style.setProperty('--x', `${st.x.toFixed(1)}px`);
      scan.style.setProperty('--y', `${st.y.toFixed(1)}px`);
      scan.style.setProperty('--r', `${r.toFixed(1)}px`);
      ring.style.transform = `translate3d(${(st.x - r).toFixed(1)}px,${(st.y - r).toFixed(1)}px,0)`;
      ring.style.width = ring.style.height = `${(r * 2).toFixed(1)}px`;

      // The lens is a weight on the web.
      const fx = ((st.x - (fr.left - box.left)) / fr.width) * FRAME.w;
      const fy = ((st.y - (fr.top - box.top)) / fr.height) * FRAME.h;
      const sag = 0.11 + Math.sin(t * 0.7) * 0.014;
      const key = `${fx.toFixed(0)}|${fy.toFixed(0)}|${(sag * 400).toFixed(0)}|${(st.lensR * 50).toFixed(0)}`;
      if (key !== lastKey) {
        lastKey = key;
        const { spokes, rings } = webPaths({ px: fx, py: fy, pull: st.lensR, sag });
        for (const w of webs) {
          for (let i = 0; i < w.s.length; i++) w.s[i].setAttribute('d', spokes[i]);
          for (let i = 0; i < w.r.length; i++) w.r[i].setAttribute('d', rings[i]);
        }
      }

      // Letters nearest the lens resolve wide; the rest of the word gives way (constant total width).
      const sigma = Math.max(W * 0.16, 140);
      for (const g of groups) {
        const ws = g.map((i, n) => {
          const c = centres[i];
          if (!c) return 1;
          const dx = st.x - c.x, dy = st.y - c.y;
          const f = Math.exp(-(dx * dx + dy * dy) / (sigma * sigma)) * st.lensR;
          return 1 + f * 2.4 + Math.sin(t * 1.1 + i * 0.9 + n) * 0.06;
        });
        const sum = ws.reduce((a, b) => a + b, 0);
        g.forEach((i, n) => {
          const s = clamp(56, 150, (REST * g.length * ws[n]) / sum);
          const v = Math.round((50 + (s - 50) * st.resolve) * 2) / 2; // half-percent steps: no needless relayout
          if (v === lastS[i]) return;
          lastS[i] = v;
          solid[i].style.fontStretch = `${v}%`;
          if (outline[i]) outline[i].style.fontStretch = `${v}%`;
        });
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerenter', onEnter);
      hero.removeEventListener('pointerleave', onLeave);
    };
  });
}
