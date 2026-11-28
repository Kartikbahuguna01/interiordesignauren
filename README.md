# AUREN Studio

Static marketing site for AUREN, a luxury interior design studio. Plain HTML, CSS and JavaScript:
no build step, no dependencies. Open `index.html` in a browser, or serve the folder with any static host.

```bash
# optional local server
python3 -m http.server 8000     # then open http://localhost:8000
```

## Structure

```
index.html                  Page markup only (no inline CSS or JS)
css/
  base.css                  Colour and font tokens, reset
  layout.css                Spacing scale, section padding, section headings
  hero.css                  Hero, header, burger, call-to-action, offer banner, full-screen menu
  specialities.css          Our Design Specialities
  arrivals.css              New Arrivals
  story.css                 The AUREN Story
  expertise.css             Our Expertise
  process.css               The Art of Design (sticky stacking steps)
  stories.css               Stories of Inspired Living (testimonials)
  footer.css                Footer info panel and image slideshow
  pinned-scroll.css         Pinned horizontal-scroll sections
  motion.css                Animation start states, timings, hover effects (loaded last)
js/
  motion-switch.js          Adds the .js class before first paint (loaded in <head>)
  components/               menu, offer-banner, scroll-indicators, testimonials, footer-carousel
  scroll/                   pinned-rows, stories-pin, art-stack (scroll-driven layouts)
  motion/                   motion-core (window.Auren helpers), smooth-scroll, hero-intro,
                            text-reveals, parallax, cursor-lens, micro-interactions, welcome-reveal
assets/images/<section>/    All photos, one folder per section (hero, specialities, arrivals, ...)
```

## Conventions

- **Load order matters.** CSS: tokens, layout, sections, `motion.css` last. JS: `motion-core.js`
  defines `window.Auren` and must load before the other `motion/` modules (the order is in `index.html`).
- **Motion is opt-in.** Every "hidden until animated" style sits under the `.js` class, which
  `motion-switch.js` skips for visitors who prefer reduced motion. Without JS the page is fully visible.
- **Section headings below the hero are static** by design (no entrance animation).
- **Welcome paragraph** uses a scroll-driven, word-by-word reveal (`js/motion/welcome-reveal.js`).
- **Spacing** comes from the `--space-*` scale in `css/layout.css`; colours from `css/base.css`.

## Adding a section

1. Add the markup to `index.html` inside a `<section id="...">`.
2. Create `css/<name>.css` and link it before `motion.css`.
3. Put images in `assets/images/<name>/`.
4. If it needs behaviour, add a script under `js/components/` and list it in `index.html`.

## Notes

- Fonts (Inter, Intel One Mono) load from Google Fonts; the site still works offline with fallbacks.
- The offer banner has one offer string; add more in `js/components/offer-banner.js` to make it cycle.
