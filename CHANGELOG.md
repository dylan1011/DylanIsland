# Changelog

## 2.0.1 (2027-01-02)

- Hero: an animated arrow points to a new "Visit my island" button, like in the earlier portfolio.
- Hero shows "Dylan Butelho". The text resume and the PDF keep the full name.
- Fonts: fixed the Google Fonts link. One bad weight list made Google refuse the whole request, so the island and the portfolio fell back to system fonts.
- CI and Docker: the content test now expects LedgerBull as Shipped, which fixes the failing unit test.

## 2.0.0 (2027-01-02)

- New portfolio home page (cheerful bento design): hero card with particle scatter, impact, projects, certifications, tools and timeline tiles, command palette (Cmd K or Ctrl K), dock, toasts and light or dark mode that is saved.
- Each section has its own card style. Work cards show only the role and the company.
- Projects are cards with status and area filters, search, a details panel with what I built, the stack and a small demo for every project. LedgerBull is Shipped and links to https://ledgerbull.vercel.app/.
- Every card section shows its first row only, with View more and View less.
- How I work: five step cards and a step-by-step dialog. The dialog scrolls on phones, and the page behind it stays still.
- Code split into modules: `schema.js`, `demos.js` and `quickview.js`. The old quick view and mini-games were removed from `app.js`, and unused styles from `island.css` (CSS about 40% smaller).
- Validation: saved settings, the URL hash and content (demo keys, live links, impact and workflow data) are checked before use.
- Tests: new unit tests for the schema checks and demo keys, and new e2e tests for the portfolio page on desktop and phone.

## 1.9.1 (2026-12-30)

- LedgerBull is marked completed (shown as Shipped) in the portfolio, the island terminal and the text resume.
- LedgerBull copy says "trade records" instead of "fills".
- Docker: the runtime image upgrades Alpine packages at build time (busybox CVE-2026-124747 flagged by Trivy).

## 1.9.0 (2026-12-27)

- Portfolio is the home page. The island loads only when you visit it (`#island` route, Back and Forward work), so the home page stays fast.
- Quick view: less text, "How I work" steps with a details dialog, a timeline, "Impact at work" and "Projects by area" charts. Dark mode is pitch black with no white card borders. Larger text.
- Island graphics: PBR materials lit by the live sky (IBL), soft PCF shadows, SSAO, ACES filmic tone mapping with lower daytime exposure, subtle bloom, god rays, TAA with contrast-adaptive sharpening and dynamic resolution.
- Atmosphere: sunlit haze, exponential-squared height fog with aerial perspective, volumetric clouds in three layers, volumetric chimney smoke with curl-noise motion and soft edges, hazy lighthouse beam.
- Water: wave-shader ocean with planar reflections. The fountain and the pond use the same look.
- Smooth shapes: high-subdivision round objects, rounded box edges, smooth rocks and tree crowns, denser terrain with gentle rolling hills.
- Performance: repeated static objects drawn as instanced meshes, distance culling and LOD, particle pooling, reflections and shadows refreshed every other frame, pixel ratio capped at 2. Devices without a real GPU get a lighter path.
- Removed `AGENT_TASK.md`.

## 1.8.0 (2026-12-15)

- Docker: multi-stage image (deps, build, test, runtime). Runtime is `node:24-alpine` with no npm and no `node_modules`, non-root, read-only friendly, with a built-in health check.
- Docker Compose: Caddy reverse proxy (compression, load balancing, automatic HTTPS with a domain) in front of 2 app containers; optional `ratelimit` profile with Redis (append-only file) and an Upstash-compatible REST bridge.
- New production server `server/index.mjs`, shared by `npm start`, e2e tests and Docker: files served from memory with brotli/gzip and ETag/304, `/healthz` and `/readyz`, graceful shutdown with draining, request timeouts and body limits, request ids and JSON access logs, trusted-proxy handling (no IP spoofing), HSTS only over HTTPS, optional multi-process mode with automatic worker restart.
- CI: Docker workflow builds and tests inside the image, smoke-tests the container (read-only, non-root, clean SIGTERM exit), scans with Trivy, and pushes to GHCR with SBOM and provenance on `main`.
- Dependabot watches Docker base images. Codespaces dev container includes Docker.
- Tests: 11 server tests. e2e can target any running site with `E2E_BASE_URL` (`npm run test:e2e:docker`).

## 1.7.2 (2026-12-15)

- Contrast: the italic grey "(In Progress)" certification text is a darker grey in light mode (and a lighter grey in dark mode) so it passes WCAG AA.

## 1.7.1 (2026-12-15)

QA pass (portfolio page and island).
- Nav: links no longer run under the theme and island buttons on tablets and small laptops (menu button up to 1180px).
- Cards never wider than the screen at 320px (degrees, skills, tickets).
- Code ribbons no longer make the page wider than the screen.
- Contrast: section labels, green dates and metrics, and ticket headers now pass WCAG AA.
- Contact links have bigger tap areas on phones.
- No focus ring on the island button when the page loads; the page itself takes focus.
- Contact chalkboard class renamed (it shared a class name with the island chalkboard).
- Project popup shows a plain ✕ on touch screens.
- No sound or audio warning before the first tap or key.
- Touch HUD: messages and the area name no longer cover the buttons, keyboard letters are hidden, Map/Quests/Wardrobe have icons, and in phone landscape the minimap is hidden and the touch buttons are smaller so nothing overlaps.
- Fountain coins slightly smaller so labels clear their neighbours.
- Route board says Route D, the same as the bus station.

## 1.7.0 (2026-12-15)

- Lights at every cart and stop:
  - Ice cream cart: bulbs round the canopy, two lantern posts, a glowing cone top and a pink light pool.
  - Coffee & chai cart: warm string lights on the front and back of the awning, two lantern posts, light pools by the tables.
  - Car park: three tall lot lamps with big light pools, a lit booth window and a lamp over the booth, a glow on the reserved spot.
  - Snack cart: bulbs round the canopy and two lantern posts.
  - Bus station: a light strip under the shelter roof, string lights along the front, and a small lamp over every route board.

## 1.6.1 (2026-12-15)

- Fix: looking at the painting or the posters, and using the computer, now free the mouse cursor right away (no Esc needed). A click does not lock it again while zoomed in. The cursor is also freed when the portfolio page opens from mouse-look.

## 1.6.0 (2026-12-15)

- Hero arrow is bigger and bolder: ink outline, accent color, stronger nudge.
- Portfolio page: each section has its own card theme.
  - About: wishing-fountain cards with a water band and gold coin icons.
  - Skills: snack-menu cards with a striped awning.
  - Projects: app-window cards with a title bar.
  - Experience: parking tickets, same as the island car park, plus a "Reserved spot" ticket that links to Contact.
  - Education: bus-station departure board header with a route line.
  - Certifications: certificate cards with a medal seal (grey for in progress).
  - Contact: café chalkboard in a wood frame.

## 1.5.1 (2026-12-15)

- Portfolio page: "Play the game" is now "Visit my island" (nav, hero, mobile menu, footer). The hero button has an animated hand-drawn arrow pointing at it (draws in, then nudges; still for reduced-motion users).

## 1.5.0 (2026-12-15)

- Lighthouse: two beams that tilt down and land on the ground or the sea, with a moving light spot where they hit.
- Lookout (treasure) tower: deck lanterns, a flag-pole lantern, string lights on the rails, a glowing chest, and path lights on the jumping stones.
- Cottage: roof now reaches the ground on both sides, with a dormer on each side. String lights under the roof edge, door lanterns, path lights and fairy lights in both trees.
- Plaza and fountain: string lights, pole lamps and the ring of ground lights are always on (brighter at night). The fountain glows at night. Path lamps light the ground.
- Light pools on the ground at night, merged into one draw call per color.
- Room: window seat with cushions, a book and a mug; a mini football goal (kick the ball in for a GOAL); a guitar; a backpack; a photo string above the bed; headphones on the desk; a plant shelf.

## 1.4.1 (2026-12-15)

- Fix: the Wardrobe options were stacked on top of each other. The Music app toggle style shared the `.sw` class name with the wardrobe rows; it is now `.os-sw`.
- Test: e2e check that wardrobe buttons never overlap.

## 1.4.0 (2026-12-15)

- New cottage: low-poly thatched cottage with a golden sweeping roof, timber frame, pink walls with stone bricks, warm glowing windows, a dormer, a round brick chimney, stepping stones, pink rocks and two trees.
- Cottage meshes are merged into one draw call per material.
- DylanOS: Resume.pdf viewer (page thumbnails, zoom) with a Download PDF button. Desktop icon, Finder, the dock and the `resume` terminal command all open it.
- Text resume page (/resume) has a Download PDF button. PDF and page images live in `public/resume/`.

## 1.3.0 (2026-12-15)

- Room: free 3D look-around (drag, arrows, mouse look, zoom) with walls that hide when they block the view, a fourth wall with a second window, zoom-in views for the painting and posters, a corner lamp and a round blue-and-garnet rug.
- DylanOS on the room computer: Code (IDE with a working terminal), Music, Finder (socials, projects, documents) and a Contact Me page.
- Portfolio page shows at most 3 cards per section, with Show more for one section at a time.

## 1.2.0 (2026-12-15)

- Room is now square and cozier, with taller walls, a standing mirror with live reflections, a wall clock and a watch, fairy lights, a sleeping cat, a bean bag, a floor lamp and more.
- Room window shows the live sky: time of day and the selected weather (rain, snow, storm, fog, clouds).
- Experience shows only company, role and dates on the portfolio page and in the game.
- Three-line menu on phones and small screens.
- The kid's football kicks are silent now.

## 1.1.0 (2026-12-15)

- Portfolio page is now the landing view, with a Play the game guide for touch and keyboard users.
- Cottage room with furniture, posters, painting, computer and a low-friction ball.
- Built-in music (4 tracks), weather ambience and a Sound panel.
- Open-world camera: mouse look with pointer lock, arrow keys to look around.
- About me now covers only technical and work topics.

## 1.0.0 (2026-12-15)

- 3D island portfolio with themed places for each resume section, NPCs, animals, weather and Syracuse day/night.
- Quick view portfolio page in the game style with white + colorful theme and light/dark mode.
- Full resume content from the master resume, in `src/js/content.js`.
- Text resume at `/resume` and automatic fallback when 3D is not available.
- Vercel deploy with strict security headers, SRI, health/log/CSP-report functions, analytics, uptime checks.
- Optional Supabase multiplayer.
- CI: lint, unit/API/realtime/build tests, size budget, Playwright e2e (desktop + phone), CodeQL, Gitleaks, Dependabot.
