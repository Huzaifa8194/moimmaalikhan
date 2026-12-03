// The web on her mask, continued across the page. Geometry lives in "frame" space: the 1600x900
// box that the portrait covers (16:9), so the web always radiates from the real mask in the photo.
export const FRAME = { w: 1600, h: 900 };
export const MASK = { x: 0.508, y: 0.405 }; // mask centre as a fraction of the photo
export const MASK_BOX = { l: 0.438, t: 0.245, w: 0.142, h: 0.345 }; // head bounds in the photo

const SPOKES = 18;
const RINGS = 11;

// Seeded jitter so the web is irregular (hand-spun) but identical on every load.
function rand(seed: number) {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

type P = { x: number; y: number };
export type WebState = { px: number; py: number; pull: number; sag: number };

const cx = FRAME.w * MASK.x;
const cy = FRAME.h * MASK.y;
const angles = Array.from({ length: SPOKES }, (_, i) => (i / SPOKES) * Math.PI * 2 + (rand(i + 1) - 0.5) * 0.22 - Math.PI / 2);
const radii = Array.from({ length: RINGS }, (_, k) => 175 * Math.pow(1.33, k) * (1 + (rand(k + 40) - 0.5) * 0.05));
const base: P[][] = radii.map((r, k) =>
  angles.map((a, i) => {
    const j = 1 + (rand(k * 31 + i * 7) - 0.5) * 0.1;
    return { x: cx + Math.cos(a) * r * j * 1.02, y: cy + Math.sin(a) * r * j * 0.94 };
  }),
);
// Spokes start at the edge of the head, not on the face.
const starts: P[] = angles.map((a) => ({ x: cx + Math.cos(a) * 128, y: cy + Math.sin(a) * 168 }));

const pts: P[][] = base.map((ring) => ring.map((p) => ({ ...p })));

/** Deform the web toward a pointer (a weight on the strands) and compute path strings. */
export function webPaths(s: WebState) {
  const sigma2 = 230 * 230;
  for (let k = 0; k < RINGS; k++) {
    for (let i = 0; i < SPOKES; i++) {
      const b = base[k][i];
      const dx = s.px - b.x, dy = s.py - b.y;
      const w = Math.exp(-(dx * dx + dy * dy) / sigma2) * s.pull;
      pts[k][i].x = b.x + dx * w * 0.24;
      pts[k][i].y = b.y + dy * w * 0.24;
    }
  }
  const spokes: string[] = [];
  for (let i = 0; i < SPOKES; i++) {
    let d = `M${starts[i].x.toFixed(1)} ${starts[i].y.toFixed(1)}`;
    for (let k = 0; k < RINGS; k++) d += `L${pts[k][i].x.toFixed(1)} ${pts[k][i].y.toFixed(1)}`;
    spokes.push(d);
  }
  const rings: string[] = [];
  for (let k = 0; k < RINGS; k++) {
    const ring = pts[k];
    let d = `M${ring[0].x.toFixed(1)} ${ring[0].y.toFixed(1)}`;
    for (let i = 0; i < SPOKES; i++) {
      const a = ring[i], b = ring[(i + 1) % SPOKES];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      // Strands sag toward the centre like a real web.
      const qx = mx + (cx - mx) * s.sag, qy = my + (cy - my) * s.sag;
      d += `Q${qx.toFixed(1)} ${qy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    rings.push(d);
  }
  return { spokes, rings };
}

export const webCounts = { spokes: SPOKES, rings: RINGS };

/** Static markup for an SVG web (server-rendered, so the no-JS frame is complete). */
export function webSVGInner(cls = '') {
  const { spokes, rings } = webPaths({ px: -9999, py: -9999, pull: 0, sag: 0.11 });
  return [
    ...spokes.map((d, i) => `<path class="${cls} s" data-i="${i}" pathLength="1" d="${d}"/>`),
    ...rings.map((d, k) => `<path class="${cls} r" data-k="${k}" pathLength="1" d="${d}"/>`),
  ].join('');
}
