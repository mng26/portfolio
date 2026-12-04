# Marmaris' Campus

The portfolio of **Marita Gereige** as a little 3D campus sitting on a desk,
with a classic one-page version for anyone who would rather just read.

- A low-poly miniature campus at golden hour, built entirely from code — no 3D
  model files, no textures, nothing to license.
- Walk around with **WASD** or the **arrow keys**. Step on a glowing pad, click
  a building, or use the bottom nav bar to open a section.
- **Lumi**, a camera-headed robot, tags along and says one line per building.
- **Classic view** (top right) is the same content as a normal scrollable page.
  Phones and small screens go straight there.
- **English / French** toggle. Both languages live in one file.
- Respects `prefers-reduced-motion`: no camera glides, no animated grain.

---

## Running it

You need [Node.js](https://nodejs.org) 18 or newer (LTS is fine).

```bash
npm install
```

```bash
npm run dev
```

That serves the site at <http://localhost:5173>.

```bash
npm run build
```

That writes the deployable site to `dist/`. Preview it with `npm run preview`.

> **No Node installed?** The site also runs with no build step at all, because
> `index.html` carries an import map pointing `three` at a CDN. Serve the
> project folder with any static server and open it. `npm run build` strips
> that import map and bundles three.js locally, which is what you want for the
> real deployment.

---

## Editing your content

**Everything you will ever need to change is in `src/content.json`.** You never
have to touch the 3D code.

Each visible string is an object with an `en` and an `fr` key:

```json
"title": { "en": "Projects", "fr": "Projets" }
```

Edit the text, save, reload. The 3D world and the classic page both read the
same file, so they can never drift apart.

| What | Where in `content.json` |
|---|---|
| Name, tagline, location | `meta` |
| Email, LinkedIn, GitHub | `links` |
| Button and interface labels | `ui` |
| Lumi's one-liners | `lumi` (one per building id) |
| About text, quick facts, portrait | `sections.clocktower` |
| Projects | `sections.lab.projects` |
| Roles and leadership | `sections.studentcenter.roles` |
| Degrees | `sections.library.entries` |
| Contact note | `sections.postoffice` |
| Skills | `skills` |

Don't rename the top-level keys or the five section ids — `clocktower`, `lab`,
`studentcenter`, `library`, `postoffice`. The 3D code looks
buildings up by those names.

Photos go in `public/photos/` — see the README in that folder for the file
names. Until a photo exists, its slot shows the monogram and a quiet
"photo coming soon" note, so nothing looks broken.

---

## Deploying

The build uses a relative base path, so the same `dist/` works on GitHub Pages,
Vercel, Netlify or any static host.

### GitHub Pages

A workflow is already committed at `.github/workflows/deploy.yml`.

```bash
git init -b main
```

```bash
git add -A && git commit -m "Marmaris' Campus"
```

```bash
git remote add origin https://github.com/mng26/<repo-name>.git
```

```bash
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment → Source:
GitHub Actions**. Every push to `main` rebuilds and publishes. The site lands
at `https://mng26.github.io/<repo-name>/`.

To publish at `https://mng26.github.io` instead, name the repository
`mng26.github.io` — nothing else changes.

### Vercel

Push to GitHub as above, then at [vercel.com/new](https://vercel.com/new)
import the repository. Vercel detects Vite; if it asks, the settings are:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

Or from this folder, without GitHub:

```bash
npx vercel
```

---

## How it is put together

```
index.html                  loader markup, canvas, font links, import map
vite.config.js              relative base, strips the no-build import map
public/photos/              your photos
src/
  content.json              ALL text, English and French
  content.js                loads it once, shared by both views
  i18n.js                   language store, t() helper
  main.js                   boot: world or classic, loading screen
  classic/classic.js        the scrollable one-page portfolio
  styles/                   base tokens + film look, classic page, world UI
  ui/                       monogram, loader, panel, nav bar, HUD, bubble
  world/
    scene.js                renderer, long-lens camera, golden-hour lights
    postfx.js               the film grade: warm, vignette, grain
    kit.js                  the low-poly building kit
    palette.js              every colour, and the campus layout numbers
    desk.js  campus.js  fountain.js
    buildings/              one file per building + the registry
    character.js  lumi.js  bus.js  pads.js
    controls.js  cameraRig.js
    index.js                assembles it, runs the frame loop
```

**The building registry** (`src/world/buildings/index.js`) is the spine: each
row ties a building to a section id, a position, how far in front its pad sits,
and how close you can walk. The nav bar, the pads, the camera poses and Lumi's
lines are all driven from it, so adding a seventh building means adding a row
and a builder file.

**Performance.** Every building, and all the trees together, bake down to a
single mesh with vertex colours, sharing one material — about 33 meshes and
~15k triangles for the whole world, comfortably 60 fps on a normal laptop. The
film look is one fullscreen pass, hand-written rather than pulled from
`three/addons`, so the only dependency is the three.js core.

**Accessibility.** The classic view is the full portfolio in plain HTML, and
it is what phones and small screens get. In the world, the nav bar is real
buttons, the side panel is real text, Esc closes, and the panel is `inert`
while closed. `prefers-reduced-motion` turns off the camera glides and the
grain.

**Links.** `#classic` opens the readable page directly, and `#projects`-style
hashes (`#clocktower`, `#lab`, `#studentcenter`, `#library`,
`#postoffice`) open the world with that section already up.

**Debugging.** Add `?debug` to the URL to get the scene graph on
`window.__world` in the console.
