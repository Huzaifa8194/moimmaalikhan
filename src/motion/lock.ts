// THE DETECTOR. One set of four corner brackets for the whole site. It locks onto whatever you
// point at (or tab to) and names it in her vocabulary: "face: withheld", "case: d.fake".
// Physics: four springs (left, top, right, bottom) on the GSAP ticker. A spring keeps its velocity
// when retargeted, so sweeping across a list feels continuous instead of restarting.
import { gsap } from 'gsap';
import { isTouch, onPage, prefersReducedMotion } from '../engine';

type Edge = { x: number; v: number };
const PAD = 8;
const edges = { l: { x: 0, v: 0 }, t: { x: 0, v: 0 }, r: { x: 0, v: 0 }, b: { x: 0, v: 0 } } as Record<'l' | 't' | 'r' | 'b', Edge>;
let root: HTMLElement | null = null;
let corners: HTMLElement[] = [];
let labelEl: HTMLElement | null = null;
let target: HTMLElement | null = null;
let home: HTMLElement | null = null;   // default resting target (the mask on the home hero)
let visible = false;
let opacity = { v: 0 };
let pending: number | undefined;
let releaseT: number | undefined;
let scrambleTween: gsap.core.Tween | null = null;
let lastPointer = { x: -1, y: -1 };
let forced: HTMLElement | null = null; // set by modules (touch: row at viewport centre)

const reduced = () => prefersReducedMotion();

function rectOf(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const pad = parseFloat(el.dataset.lockPad ?? `${PAD}`);
  return { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad, w: r.width, h: r.height };
}

const GLYPHS = '#/\\|=+<>_:.';
function setLabel(text: string) {
  if (!labelEl) return;
  scrambleTween?.kill();
  if (reduced()) { labelEl.textContent = text; return; }
  const o = { p: 0 };
  scrambleTween = gsap.to(o, {
    p: 1, duration: 0.32, ease: 'none',
    onUpdate: () => {
      const n = Math.floor(o.p * text.length);
      labelEl!.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
    },
    onComplete: () => { labelEl!.textContent = text; },
  });
}

function labelFor(el: HTMLElement) {
  return el.dataset.lock || (el.textContent || '').trim().toLowerCase().slice(0, 32);
}

function commit(el: HTMLElement | null) {
  if (el === target) return;
  const wasHidden = !visible || !target;
  target = el;
  if (!el) { hide(); return; }
  if (!root) return;
  root.classList.toggle('is-dark', !!el.closest('[data-tone="dark"]'));
  root.classList.toggle('is-soft', !!el.closest('[data-soft]'));
  setLabel(labelFor(el));
  const r = rectOf(el);
  if (wasHidden || reduced()) {
    // Acquire: snap in from 10% larger, no flight from an old position.
    const gx = (r.r - r.l) * 0.1, gy = (r.b - r.t) * 0.1;
    edges.l.x = r.l - gx; edges.r.x = r.r + gx; edges.t.x = r.t - gy; edges.b.x = r.b + gy;
    edges.l.v = edges.r.v = edges.t.v = edges.b.v = 0;
    if (reduced()) { edges.l.x = r.l; edges.r.x = r.r; edges.t.x = r.t; edges.b.x = r.b; }
  }
  visible = true;
  gsap.to(opacity, { v: 1, duration: reduced() ? 0.12 : 0.18, ease: 'power2.out', overwrite: true });
}

function hide() {
  visible = false;
  gsap.to(opacity, { v: 0, duration: 0.22, ease: 'power2.out', overwrite: true });
}

function want(el: HTMLElement | null, immediate = false) {
  clearTimeout(pending);
  clearTimeout(releaseT);
  if (el) {
    if (immediate || !target || !visible) commit(el);
    else pending = window.setTimeout(() => commit(el), 45); // dwell: fast sweeps do not thrash
  } else {
    releaseT = window.setTimeout(() => {
      const fallback = forced || (home && inView(home) ? home : null);
      commit(fallback);
      if (!fallback) hide();
    }, 180);
  }
}

function inView(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight && r.width > 0;
}

/** Modules can point the detector at something (touch: the row crossing the centre). */
export function lockOnto(el: HTMLElement | null) {
  forced = el;
  want(el, true);
}
/** The element the detector rests on when nothing is pointed at. */
export function setLockHome(el: HTMLElement | null) {
  home = el;
}
export const lockTarget = () => target;

function step(dt: number) {
  if (!target || !root) return;
  if (!target.isConnected) { target = null; hide(); return; }
  const r = rectOf(target);
  if (reduced()) {
    edges.l.x = r.l; edges.t.x = r.t; edges.r.x = r.r; edges.b.x = r.b;
    return;
  }
  // Direction of travel: the leading edge is stiffer, so the frame stretches toward the target.
  const dx = (r.l + r.r) / 2 - (edges.l.x + edges.r.x) / 2;
  const dy = (r.t + r.b) / 2 - (edges.t.x + edges.b.x) / 2;
  const K = 560, D = 46, KL = 760, KT = 400;
  const spring = (e: Edge, goal: number, k: number) => {
    const a = -k * (e.x - goal) - D * e.v;
    e.v += a * dt; e.x += e.v * dt;
  };
  spring(edges.l, r.l, dx < 0 ? KL : dx > 0 ? KT : K);
  spring(edges.r, r.r, dx > 0 ? KL : dx < 0 ? KT : K);
  spring(edges.t, r.t, dy < 0 ? KL : dy > 0 ? KT : K);
  spring(edges.b, r.b, dy > 0 ? KL : dy < 0 ? KT : K);
}

function render() {
  if (!root || !labelEl) return;
  root.style.opacity = labelEl.style.opacity = String(opacity.v);
  if (opacity.v < 0.001) return;
  const dpr = devicePixelRatio || 1;
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  const l = snap(edges.l.x), t = snap(edges.t.x), r = snap(edges.r.x), b = snap(edges.b.x);
  corners[0].style.transform = `translate3d(${l}px,${t}px,0)`;
  corners[1].style.transform = `translate3d(${r}px,${t}px,0)`;
  corners[2].style.transform = `translate3d(${l}px,${b}px,0)`;
  corners[3].style.transform = `translate3d(${r}px,${b}px,0)`;
  // Label sits above the top-left corner; flips inside or below near the viewport edges (no animation).
  const lw = labelEl.offsetWidth, lh = labelEl.offsetHeight;
  let lx = l, ly = t - lh - 4;
  if (ly < 64) ly = b + 4;
  if (ly + lh > innerHeight - 4) ly = t + 4;
  if (lx + lw > innerWidth - 8) lx = Math.max(8, r - lw);
  if (lx < 8) lx = 8;
  labelEl.style.transform = `translate3d(${snap(lx)}px,${snap(ly)}px,0)`;
}

let booted = false;
export function startLock() {
  if (booted) return;
  booted = true;
  root = document.getElementById('lock');
  if (!root) return;
  corners = [...root.querySelectorAll<HTMLElement>('.c')];
  labelEl = document.getElementById('lock-label');

  const fine = !isTouch();
  if (fine) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (Math.abs(e.clientX - lastPointer.x) + Math.abs(e.clientY - lastPointer.y) < 2) return;
      lastPointer = { x: e.clientX, y: e.clientY };
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-lock]');
      if (el !== target || !visible) want(el);
      else { clearTimeout(releaseT); clearTimeout(pending); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => want(null));
  }
  // Keyboard: the detector follows :focus-visible immediately (never waits for a spring).
  document.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    if (!el.matches(':focus-visible')) return;
    const t = el.closest<HTMLElement>('[data-lock]') || el;
    want(t, true);
  });
  document.addEventListener('focusout', () => want(null));

  let last = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now();
    let dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    // Fixed sub-steps keep the spring identical at 60 and 144 Hz.
    while (dt > 0) { const h = Math.min(dt, 1 / 120); step(h); dt -= h; }
    render();
  });

  onPage(() => {
    target = null; forced = null; home = null;
    visible = false; opacity.v = 0;
    return () => { clearTimeout(pending); clearTimeout(releaseT); target = null; forced = null; home = null; };
  });
}

/** Rect of the current lock (for page transitions that grow out of it). */
export function lockRect() {
  if (!visible || opacity.v < 0.5) return null;
  return { l: edges.l.x, t: edges.t.x, r: edges.r.x, b: edges.b.x };
}
export function lockLabel() {
  return target ? labelFor(target) : '';
}
