// Images arrive unresolved: a coarse pixel guess that sharpens into the real frame when it enters
// the viewport. Markup: <figure data-pixel><img …></figure>. The <img> stays the real content.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';

gsap.registerPlugin(ScrollTrigger);

export function startResolve() {
  onPage(() => {
    if (prefersReducedMotion()) {
      document.querySelectorAll<HTMLElement>('[data-pixel]').forEach((f) => f.classList.add('is-resolved'));
      return;
    }
    const kills: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>('[data-pixel]').forEach((fig) => {
      const img = fig.querySelector('img');
      if (!img) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'pixel-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      fig.appendChild(canvas);
      const ctx = canvas.getContext('2d')!;
      const off = document.createElement('canvas');
      const octx = off.getContext('2d')!;
      const st = { block: 42 };
      let ready = false;

      const draw = () => {
        if (!ready) return;
        const r = img.getBoundingClientRect();
        Object.assign(canvas.style, { left: img.offsetLeft + "px", top: img.offsetTop + "px", width: r.width + "px", height: r.height + "px" });
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const cw = Math.max(1, Math.round(r.width * dpr)), ch = Math.max(1, Math.round(r.height * dpr));
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
        const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
        const fit = getComputedStyle(img).objectFit;
        let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (fit === 'cover') { sw = cw / s; sh = ch / s; sx = (img.naturalWidth - sw) / 2; sy = (img.naturalHeight - sh) / 2; }
        const block = st.block * dpr;
        const w = Math.max(1, Math.ceil(cw / block)), h = Math.max(1, Math.ceil(ch / block));
        off.width = w; off.height = h;
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(off, 0, 0, w, h, 0, 0, cw, ch);
      };
      const done = () => { fig.classList.add('is-resolved'); canvas.remove(); };
      // The real <img> stays painted underneath (LCP, no-JS); the canvas covers it with a coarse
      // guess as soon as the image decodes, and resolves when it scrolls into view.
      const prime = () => { ready = true; draw(); fig.classList.add('is-pixel'); };
      if (img.complete && img.naturalWidth) prime(); else img.decode().then(prime).catch(done);
      const go = () => {
        const run = () => {
          if (!ready) prime();
          gsap.to(st, {
            block: 1, duration: 1.1, ease: 'expo.out', delay: parseFloat(fig.dataset.delay || '0'),
            onUpdate: draw,
            onComplete: done,
          });
        };
        if (img.complete && img.naturalWidth) run();
        else img.decode().then(run).catch(done);
      };
      const stt = ScrollTrigger.create({ trigger: fig, start: 'top 92%', once: true, onEnter: go });
      kills.push(() => { stt.kill(); canvas.remove(); });
    });
    return () => kills.forEach((k) => k());
  });
}
