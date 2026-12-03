// WORK PAGE: the unresolved wall. Every cover is a coarse pixel guess. The pointer is a scan lens
// that shows the sharp frame underneath; holding it on a tile resolves the whole project.
// Touch: the tile crossing the middle of the screen resolves. Idle: unresolved tiles breathe.
import { gsap } from 'gsap';
import { isTouch, onPage, prefersReducedMotion } from '../engine';
import { lockOnto } from './lock';

type Tile = {
  a: HTMLAnchorElement; img: HTMLImageElement; cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  status: HTMLElement | null; st: { block: number; lens: number }; lx: number; ly: number; tx: number; ty: number;
  inside: boolean; resolved: boolean; dwell?: number; tw?: gsap.core.Tween; visible: boolean; dirty: boolean;
};

export function startWall() {
  onPage(() => {
    const wall = document.querySelector<HTMLElement>('[data-wall]');
    if (!wall || prefersReducedMotion()) return;
    const touch = isTouch();
    const off = document.createElement('canvas');
    const octx = off.getContext('2d')!;
    const offs: (() => void)[] = [];

    const tiles: Tile[] = [...wall.querySelectorAll<HTMLAnchorElement>('[data-tile]')].map((a) => {
      const cv = a.querySelector<HTMLCanvasElement>('canvas')!;
      return {
        a, cv, ctx: cv.getContext('2d')!, img: a.querySelector('img')!, status: a.querySelector('[data-tile-status]'),
        st: { block: 30, lens: 0 }, lx: 0, ly: 0, tx: 0, ty: 0, inside: false, resolved: false, visible: false, dirty: true,
      };
    });
    wall.classList.add('is-live');

    const size = (t: Tile) => {
      const r = t.cv.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      t.cv.width = Math.max(1, Math.round(r.width * dpr));
      t.cv.height = Math.max(1, Math.round(r.height * dpr));
      t.dirty = true;
    };
    const ro = new ResizeObserver((es) => es.forEach((e) => { const t = tiles.find((x) => x.cv === e.target); if (t) size(t); }));
    tiles.forEach((t) => { ro.observe(t.cv); t.img.decode().then(() => { t.dirty = true; }).catch(() => {}); });

    const draw = (t: Tile) => {
      const { img, cv, ctx } = t;
      if (!img.complete || !img.naturalWidth) return;
      const cw = cv.width, ch = cv.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const sw = cw / s, sh = ch / s, sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
      const block = Math.max(1, t.st.block * dpr);
      ctx.save();
      if (block <= 1.5) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
      } else {
        const w = Math.max(1, Math.ceil(cw / block)), h = Math.max(1, Math.ceil(ch / block));
        off.width = w; off.height = h;
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(off, 0, 0, w, h, 0, 0, cw, ch);
        // The lens: a sharp window into the real frame.
        const r = t.st.lens * Math.min(cw, ch) * 0.34;
        if (r > 1) {
          ctx.beginPath();
          ctx.arc(t.lx * dpr, t.ly * dpr, r, 0, Math.PI * 2);
          ctx.clip();
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
          ctx.restore(); ctx.save();
          ctx.beginPath();
          ctx.arc(t.lx * dpr, t.ly * dpr, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#f2c230';
          ctx.lineWidth = 1.5 * dpr;
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const setStatus = (t: Tile, text: string) => { if (t.status) t.status.textContent = text; };
    const resolve = (t: Tile) => {
      if (t.resolved) return;
      t.resolved = true;
      t.a.classList.add('is-resolved');
      setStatus(t, `resolving: ${t.a.dataset.short}`);
      t.tw?.kill();
      t.tw = gsap.to(t.st, {
        block: 1, lens: 0, duration: 0.9, ease: 'expo.out',
        onUpdate: () => { t.dirty = true; },
        onComplete: () => setStatus(t, `${t.a.dataset.short}: ${t.a.dataset.domain}`),
      });
    };
    const unresolve = (t: Tile) => {
      clearTimeout(t.dwell);
      if (!t.resolved && !t.inside) return;
      t.resolved = false;
      t.a.classList.remove('is-resolved');
      setStatus(t, 'unresolved');
      t.tw?.kill();
      t.tw = gsap.to(t.st, { block: 30, lens: 0, duration: 0.5, ease: 'power3.out', onUpdate: () => { t.dirty = true; } });
    };

    if (!touch) {
      tiles.forEach((t) => {
        const move = (e: PointerEvent) => {
          const r = t.cv.getBoundingClientRect();
          t.tx = e.clientX - r.left; t.ty = e.clientY - r.top;
        };
        const enter = (e: PointerEvent) => {
          move(e);
          t.lx = t.tx; t.ly = t.ty; // the lens opens where the pointer entered, no sweep
          t.inside = true;
          if (!t.resolved) {
            t.tw?.kill();
            t.tw = gsap.to(t.st, { lens: 1, duration: 0.45, ease: 'expo.out', onUpdate: () => { t.dirty = true; } });
            setStatus(t, 'scanning');
          }
          clearTimeout(t.dwell);
          t.dwell = window.setTimeout(() => resolve(t), 650);
        };
        const leave = () => { t.inside = false; unresolve(t); };
        const focus = () => resolve(t);
        const blur = () => { t.inside = false; unresolve(t); };
        t.a.addEventListener('pointermove', move, { passive: true });
        t.a.addEventListener('pointerenter', enter);
        t.a.addEventListener('pointerleave', leave);
        t.a.addEventListener('focus', focus);
        t.a.addEventListener('blur', blur);
        offs.push(() => {
          t.a.removeEventListener('pointermove', move); t.a.removeEventListener('pointerenter', enter);
          t.a.removeEventListener('pointerleave', leave); t.a.removeEventListener('focus', focus); t.a.removeEventListener('blur', blur);
          clearTimeout(t.dwell);
        });
      });
    } else {
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        const t = tiles.find((x) => x.a === en.target);
        if (!t) return;
        if (en.isIntersecting) { t.inside = true; resolve(t); lockOnto(t.a); }
        else { t.inside = false; unresolve(t); }
      }), { rootMargin: '-40% 0px -40% 0px' });
      tiles.forEach((t) => io.observe(t.a));
      offs.push(() => io.disconnect());
    }

    const vis = new IntersectionObserver((es) => es.forEach((e) => {
      const t = tiles.find((x) => x.cv === e.target);
      if (t) t.visible = e.isIntersecting;
    }));
    tiles.forEach((t) => vis.observe(t.cv));

    const tick = () => {
      const time = gsap.ticker.time;
      const k = 1 - Math.pow(0.78, gsap.ticker.deltaRatio());
      tiles.forEach((t, i) => {
        if (!t.visible) return;
        if (t.inside && t.st.lens > 0.01) {
          const nx = t.lx + (t.tx - t.lx) * k, ny = t.ly + (t.ty - t.ly) * k;
          if (Math.abs(nx - t.lx) + Math.abs(ny - t.ly) > 0.2) t.dirty = true;
          t.lx = nx; t.ly = ny;
        }
        // Idle: unresolved guesses breathe between coarse blocks.
        if (!t.resolved && !t.inside && (!t.tw || !t.tw.isActive())) {
          t.st.block = 30 + Math.sin(time * 0.8 + i * 1.3) * 5;
          t.dirty = true;
        }
        if (t.dirty) { t.dirty = false; draw(t); }
      });
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      vis.disconnect();
      tiles.forEach((t) => t.tw?.kill());
      offs.forEach((f) => f());
    };
  });
}
