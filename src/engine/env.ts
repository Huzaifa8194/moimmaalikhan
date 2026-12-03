export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = () => matchMedia('(max-width: 767px)').matches;

// Shared easing vocabulary. Motion verb: RESOLVE (ambiguous → sure).
export const ease = {
  out: 'expo.out', // resolve: confident deceleration
  inOut: 'expo.inOut', // curtains, page transitions
  soft: 'power3.out', // small UI
  lock: 'power4.out', // bracket lock, snappy
} as const;
export const lockCss = 'cubic-bezier(0.23, 1, 0.32, 1)';
