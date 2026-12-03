# Moimma Ali Khan · portfolio

**Concept: Resolve, face withheld.** Moimma designs the moment software goes from unsure to sure.
Everything on the site resolves under your attention, except her face.

- Hero: the web on her mask spreads across the page, behind a cutout of her. A scan lens shows an edge-detected "detector view", and the letters of her name widen as the lens nears them.
- Detector brackets lock onto whatever you point at or tab to, and name it in her vocabulary.
- Work index and `/work/` wall: covers start as pixel guesses and resolve when you look at them.
- Four case studies (raw input → ambiguity → states → confidence), an About page, and a 404 with her pineapple.

Stack: Astro 7 (Vite) + GSAP + Lenis, vanilla TS, no WebGL. Design notes are in `DESIGN.md`. All content is in `src/data/site.ts`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run preview
```

Before deploying, set the real domain in `astro.config.mjs` (`site`), `src/data/site.ts` (`url`) and `public/robots.txt`.
