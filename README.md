# Portfolio

Jessica Aceret's portfolio. Plain HTML, CSS and JavaScript, served by GitHub Pages from the root of `main`. There is no build step.

| Path | Page | Figma frame |
| --- | --- | --- |
| `index.html` | Home | Home / System |
| `work/global-libraries/` | Shaping global libraries for local classrooms | Content creation / System |
| `work/kolibri-studio/` | Streamlining curriculum management tools | Studio / System |

- `css/site.css` has the design tokens and text styles. Names match the "Design system" page in Figma.
- `css/hero.css` and `js/hero.js` are the home page hero. The cycling words and the timing are at the top of `hero.js`.
- Each image has a normal and a `-2x` version.

Preview locally with `python3 -m http.server`, then open http://localhost:8000.

How the site and Figma stay in step is in `CLAUDE.md`.

## Before launch

- Remove the `noindex` tag from all three pages.
