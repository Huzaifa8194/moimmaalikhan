// WORK INDEX: the signature RESOLVE. Point at a project and its cover goes from a coarse pixel
// guess to full resolution inside the preview, while its title widens and the detector locks on.
// At rest the preview holds an unresolved guess that slowly breathes (idle state).
import { gsap } from 'gsap';
import { isTouch, onPage, prefersReducedMotion } from '../engine';
import { lockOnto } from './lock';

const GLYPHS = '#/\\|=+<>_:.';
function scramble(el: HTMLElement, text: string, reduced: boolean) {
  if (reduced) { el.textContent = text; return; }
  const o = { p: 0 };
  gsap.to(o, {
    p: 1, duration: 0.36, ease: 'none', overwrite: true,
    onUpdate: () => {
      const n = Math.floor(o.p * text.length);
      el.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    },
    onComplete: () => { el.textContent = text; },
  });
}

export function startWork() {
  onPage(() => {
    const list = document.querySelector<HTMLElement>('[data-index]');
    if (!list) return;
    const rows = [...list.querySelectorAll<HTMLAnchorElement>('[data-row]')];
    const preview = document.querySelector<HTMLElement>('[data-preview]');
    const canvas = preview?.querySelector<HTMLCanvasElement>('canvas');
    const label = preview?.querySelector<HTMLElement>('[data-preview-label]');
    const reduced = prefersReducedMotion();
    const touch = isTouch();
    const offs: (() => void)[] = [];

    const images = rows.map((r) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = r.dataset.cover!;
      return im;
    });

    const st = { block: 36, idle: 1 };
    let shown = 0;        // index of the image currently drawn
    let active = -1;      // index the visitor is pointing at
    let dirty = true;
    const ctx = canvas?.getContext('2d');
    const off = document.createElement('canvas');
    const octx = off.getContext('2d')!;

    const size = () => {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      dirty = true;
    };
    size();
    const ro = new ResizeObserver(size);
    if (canvas) ro.observe(canvas);

    const draw = () => {
      if (!ctx || !canvas) return;
      const im = images[shown];
      if (!im.complete || !im.naturalWidth) return;
      const cw = canvas.width, ch = canvas.height;
      // cover crop
      const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      const sw = cw / s, sh = ch / s;
      const sx = (im.naturalWidth - sw) / 2, sy = (im.naturalHeight - sh) / 2;
      const block = Math.max(1, st.block * (Math.min(devicePixelRatio || 1, 2)));
      if (block <= 1.5) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(im, sx, sy, sw, sh, 0, 0, cw, ch);
        return;
      }
      const w = Math.max(1, Math.ceil(cw / block)), h = Math.max(1, Math.ceil(ch / block));
      off.width = w; off.height = h;
      octx.imageSmoothingEnabled = true;
      octx.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, w, h, 0, 0, cw, ch);
    };
    images.forEach((im) => im.addEventListener('load', () => { dirty = true; }));

    const pendingText = 'pending: point at a project';
    const touchText = 'pending: scroll the list';
    if (label) label.textContent = touch ? touchText : pendingText;

    let tl: gsap.core.Timeline | null = null;
    const show = (i: number) => {
      if (i === active) return;
      active = i;
      rows.forEach((r, n) => r.classList.toggle('is-active', n === i));
      list.classList.toggle('has-active', i > -1);
      if (i < 0) {
        tl?.kill();
        tl = gsap.timeline().to(st, { block: 36, duration: reduced ? 0 : 0.5, ease: 'power3.out', onUpdate: () => { dirty = true; } });
        if (label) scramble(label, touch ? touchText : pendingText, reduced);
        return;
      }
      const row = rows[i];
      if (label) scramble(label, `resolving: ${row.dataset.short}`, reduced);
      tl?.kill();
      if (reduced) {
        shown = i; st.block = 1; dirty = true;
        if (label) label.textContent = `${row.dataset.short}: ${row.dataset.domain}`;
        return;
      }
      tl = gsap.timeline()
        .to(st, { block: 44, duration: shown === i ? 0 : 0.16, ease: 'power2.in', onUpdate: () => { dirty = true; } })
        .add(() => { shown = i; dirty = true; })
        .to(st, { block: 1, duration: 0.85, ease: 'expo.out', onUpdate: () => { dirty = true; } })
        .add(() => { if (label) scramble(label, `${row.dataset.short}: ${row.dataset.domain}`, false); }, 0.42);
    };

    rows.forEach((row, i) => {
      const enter = () => show(i);
      row.addEventListener('pointerenter', enter);
      row.addEventListener('focus', enter);
      offs.push(() => { row.removeEventListener('pointerenter', enter); row.removeEventListener('focus', enter); });
    });
    const leave = () => show(-1);
    list.addEventListener('pointerleave', leave);
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget as Node)) leave(); });
    offs.push(() => list.removeEventListener('pointerleave', leave));

    // Touch: the row crossing the middle of the screen resolves by itself.
    if (touch) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const i = rows.indexOf(en.target as HTMLAnchorElement);
            show(i);
            lockOnto(rows[i]);
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      rows.forEach((r) => io.observe(r));
      const listIo = new IntersectionObserver(([en]) => { if (!en.isIntersecting) { show(-1); lockOnto(null); } });
      listIo.observe(list);
      offs.push(() => { io.disconnect(); listIo.disconnect(); });
    }

    let onScreen = false;
    const vis = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; });
    if (preview) vis.observe(preview);

    const tick = () => {
      if (!onScreen) return;
      // Idle: an unresolved preview breathes between coarse guesses.
      if (active < 0 && !reduced && (!tl || !tl.isActive())) {
        st.block = 34 + Math.sin(gsap.ticker.time * 0.9) * 6;
        dirty = true;
      }
      if (dirty) { dirty = false; draw(); }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      tl?.kill();
      ro.disconnect();
      vis.disconnect();
      offs.forEach((f) => f());
    };
  });
}
