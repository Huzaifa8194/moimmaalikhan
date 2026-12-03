// Shared micro-interactions: pineapple fill on CTAs, copy-email, header that steps aside.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, isTouch, onPage, onScroll, prefersReducedMotion, scrollToTarget } from '../engine';

export function startUI() {
  // Header steps aside while scrolling down, returns on the way up.
  let hidden = false;
  onScroll(({ y, velocity }) => {
    const h = document.querySelector('.site-header');
    if (!h) return;
    const want = y > 240 && velocity > 0.4;
    const show = velocity < -0.4 || y < 240;
    if (want && !hidden) { hidden = true; h.classList.add('is-hidden'); }
    else if (show && hidden) { hidden = false; h.classList.remove('is-hidden'); }
  });

  // Same-page anchors scroll smoothly (and never get swallowed by the router).
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.querySelector<HTMLElement>(url.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    scrollToTarget(target);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }, true);

  onPage(() => {
    const offs: (() => void)[] = [];
    document.querySelector('.site-header')?.classList.remove('is-hidden');
    hidden = false;

    // Header ink follows the chapter under it.
    const html = document.documentElement;
    html.classList.remove('is-dark');
    document.querySelectorAll<HTMLElement>('[data-tone="dark"]').forEach((sec) => {
      const st = ScrollTrigger.create({
        trigger: sec, start: 'top 40px', end: 'bottom 40px',
        onToggle: (s) => html.classList.toggle('is-dark', s.isActive),
      });
      offs.push(() => st.kill());
    });

    // Buttons: the pineapple floods in from where the pointer entered.
    if (!isTouch() && !prefersReducedMotion()) {
      document.querySelectorAll<HTMLElement>('[data-fill]').forEach((btn) => {
        const fill = btn.querySelector<HTMLElement>('.btn__fill');
        if (!fill) return;
        const at = (e: PointerEvent) => { const r = btn.getBoundingClientRect(); return `${e.clientX - r.left}px ${e.clientY - r.top}px`; };
        let closed = true;
        const open = (p: string) => {
          if (closed) gsap.set(fill, { clipPath: `circle(0% at ${p})` });
          closed = false;
          btn.classList.add('is-filled');
          gsap.to(fill, { clipPath: `circle(150% at ${p})`, duration: 0.5, ease: ease.soft, overwrite: true });
        };
        const close = (p: string) => {
          btn.classList.remove('is-filled');
          gsap.to(fill, { clipPath: `circle(0% at ${p})`, duration: 0.4, ease: ease.soft, overwrite: true, onComplete: () => { closed = true; } });
        };
        const enter = (e: PointerEvent) => open(at(e));
        const leave = (e: PointerEvent) => close(at(e));
        const focus = () => btn.matches(':focus-visible') && open('50% 50%');
        const blur = () => close('50% 50%');
        btn.addEventListener('pointerenter', enter); btn.addEventListener('pointerleave', leave);
        btn.addEventListener('focus', focus); btn.addEventListener('blur', blur);
        offs.push(() => {
          btn.removeEventListener('pointerenter', enter); btn.removeEventListener('pointerleave', leave);
          btn.removeEventListener('focus', focus); btn.removeEventListener('blur', blur);
        });
      });
    }

    // Copy email: the D.fake wink.
    document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => {
      const status = document.querySelector<HTMLElement>('[data-copy-status]');
      const click = async () => {
        const text = b.dataset.copy!;
        try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked: the mailto link still works */ }
        if (status) {
          status.textContent = 'Copied. That one is real, we checked.';
          gsap.fromTo(status, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: ease.soft });
          gsap.to(status, { autoAlpha: 0, duration: 0.3, delay: 2.6 });
        }
        b.classList.add('is-done');
        setTimeout(() => b.classList.remove('is-done'), 1800);
      };
      b.addEventListener('click', click);
      offs.push(() => b.removeEventListener('click', click));
    });

    return () => offs.forEach((f) => f());
  });
}
