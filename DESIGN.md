# DESIGN.md: Moimma Ali Khan, portfolio

## Brief
- Subject: Moimma Ali Khan, product designer (UX strategy, visual design, product thinking).
- Audience: product teams and studios hiring a product designer; recruiters.
- Job: get hired / get booked. Show four product case studies and a range of visual work.
- Assets: her current Framer site (content reference only): masked portrait, 4 case studies,
  5 visual-design pieces, the pineapple "tap to crush" intro.
- Stack: **Astro 7 (Vite under the hood) + GSAP + Lenis**, vanilla TS. Reason: a content-only
  showcase where motion is the product. Static HTML per page, ClientRouter for page transitions,
  ~75 KB JS. No WebGL: the signature runs on DOM, SVG and a 2D canvas.

## Concepts considered
| | Idea | Anchor | O/F/Fe/P |
|---|---|---|---|
| A. Inspect mode | pointer is a design-tool inspector | product design material | 4/4/4/3 |
| B. Every state | page steps through UI states | her InBrain line | 4/5/3/3 |
| C. Detection lens | pointer locks detection boxes | mask + D.fake + DetectifAI | 5/4/4/2 |
| D. Tap to crush | physics toy | her pineapple intro | 3/4/3/4 |

Three independent critics (juror, design engineer, contrarian CD) were run on these. Juror: C
wins, A is a Figma clone. Engineer: A's physics, C as a cameo. Contrarian: "the mask is the
wireframe". **Pick: C as the spine, B's states as structure, the contrarian's web as the grid,
the engineer's physics for the brackets.** D survives only on the 404.

## Concept card
```
Idea:        Moimma designs the moment software goes from unsure to sure. Everything on this
             site resolves under your attention. Except her face.
Metaphor:    a detection pass over a masked designer. The white web on her mask is the page's
             structure; your attention is the detector.
Signature:   RESOLVE. Point at a project: corner brackets lock onto the row, its title widens
             from a squeezed sliver (Anybody wdth 50) to full width (wdth 150), and its cover
             appears inside the lock pixelated, then sharpens to full resolution. Point at her
             mask: the brackets lock and the label reads "face: withheld".
Emotion:     curious, a little cheeky, then very precise.
Motion verb: resolve. Ambiguous → sure. Squeezed → wide. Pixel → sharp. Loose → locked.
             Lock = fast, snappy (0.18–0.26 s). Resolve = confident decel (expo.out, 0.5–0.9 s).
Screenshot:  the hero: lavender field, the web radiating from her mask across the whole
             viewport, brackets locked on the mask with "face: withheld", the giant MOIMMA
             half-resolved under the pointer.
```

## Art direction
### Palette (from her portrait + her pineapple)
| Role | Hex | Source |
|---|---|---|
| ground | `#D9D6E4` | the lavender-grey wall in her portrait |
| ink | `#11173A` | navy hoodie + mask |
| web | `#F7F6FB` | the white web lines on the mask (also the inverted ground) |
| muted | `#4A4766` | secondary text, AA on ground (≈6.5:1) |
| signal | `#F2C230` | pineapple yellow: brackets, scan line, lock fills. Never text on lavender |
| line | `rgb(17 23 58 / 0.14)` | hairlines |
| curtain | `#11173A` | transitions |
Dark chapter (work index, footer): ground ink, text web, signal stays.

### Type
- **Anybody** (Google, variable `wdth 50–150`, `wght 100–900`). Width IS the concept: squeezed =
  unresolved, wide = resolved. Display: wght 800, tracking -0.02em at wdth 150 (wide faces need
  less negative tracking), leading 0.82. Body: wdth 100, wght 400, 17–18px, 1.5.
- **Martian Mono** (Google, variable) only for detector labels (bracket captions, meta). Small,
  11–13px, uppercase avoided; lowercase "key: value" voice.
- Scale: mega `clamp(4.5rem, 1rem + 15vw, 17rem)`, xl, l, m, body, s, xs (tokens).

### Grid
12 cols desktop / 4 phone, gutter `clamp(1rem, .6rem + 1.6vw, 2.5rem)`. Hang text from col 1,
col 5 and col 9. Section rhythm: hero full viewport, index airy (28u), about tight statement,
contact full viewport.

### Shape
Radius 0 everywhere, except B.care's brackets which round to 6px (compassion softens the system).

### Motion language
- `ease.out` = expo.out (resolve), `ease.lock` = `cubic-bezier(0.23,1,0.32,1)` (bracket lock),
  `ease.inOut` = expo.inOut (curtain). Emil rule: no ease-in on UI, hovers ≤ 300 ms, press 0.97.
- Brackets: one global DOM overlay of four L-corners; driven by a spring on the GSAP ticker
  (k≈520, d≈44), leading edge stiffer than trailing. Dwell 60 ms before re-lock on fast sweeps.
  Keyboard focus moves it with a 90 ms tween. Touch: rows crossing the viewport centre lock.
  Reduced motion: 120 ms crossfade at final bounds.
- Hover treatments per role:
  - Project rows → RESOLVE (brackets + width + pixel-to-sharp cover).
  - Nav links → width resolve on the label (wdth 70 → 140) + signal underline tick.
  - CTAs → signal fill floods from the pointer side, label stays ink.
  - Inline links → underline at rest that rises.
  - Utility (socials, legal) → color/underline only.
- Idle: the hero web is a live structure. Lines sag toward the pointer (a weight on the web),
  then relax; with no input a very slow breath (±2px) keeps it alive. Paused off screen,
  static under reduced motion.

### Continuity
- Loader (≤ 1.6 s): navy field; a single white thread draws from centre, branches into the web,
  the counter reads "resolving 000–100". The web pulls back onto the mask as the lavender floods
  in: the loader's last frame is the hero web.
- Page transition: the locked bracket box on the clicked element grows to fill the viewport
  (shared element), ink fills; the new page arrives with its title squeezed and resolves.
- Case pages: title resolves on enter.

### Composition plan
```
HOME
[hero  — poster]   name TL "Moimma Ali Khan" · nav TR (Work About Contact)
                   web SVG full-bleed radiating from mask centre
                   portrait centred-right, brackets "face: withheld"
                   MOIMMA mega across bottom, wdth driven by pointer proximity
                   BL: "product designer" line   BR: "scroll to resolve"
[statement]        8-col statement at t-l, words resolve on scroll (squeezed → wide)
[index — dark]     4 rows: no., title (mega-ish), discipline, states; hover = RESOLVE
[visual work]      gallery wall: Oakley, Meridian, Oxygon, Arch, Wave Studios, deliberate gaps
[about — pair]     image left 7 cols, bio 4 cols offset, "how I work" states list
[contact — finale] "Identity: withheld. Contact: confirmed." giant email (copy on click)
CASE
[hero]   title mega, meta row (discipline, focus, states), cover full-bleed
[raw input] problem   [ambiguity]   [states strip: real screens]   [confidence] outcome
[next]   next case already locked in brackets
404      the pineapple in a box: "unclassified object. not a page." tap to crush.
```

### Genericness test (changes made)
- Rejected Figma-blue selection handles + W×H labels (every PD portfolio): brackets + words.
- Rejected green HUD / fake confidence %: no numbers, labels are states in her vocabulary.
- Rejected Clash Display + glass pill nav (her current template): Anybody width axis, flat.
- Rejected lavender-purple gradient: flat lavender sampled from her own photo, navy, pineapple.
