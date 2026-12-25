# Portfolio production review

24 December 2026 · Local production build · Node 22.19.0 · npm 10.9.3

## Release decision

The site builds from its lockfile and is suitable for a GitHub push. The static output is ready for a Vercel build with the Vite preset, repository root and `dist` output. Confirm that the production environment has the intended public Web3Forms key. Sending a message and verifying delivery were outside the scope of this test. No commits, pushes, deployments or account changes were made.

The initial working tree was clean. The app uses client-rendered React, Tailwind CSS, Framer Motion and React Three Fiber. It has no server-rendered pages, hydration step, custom API, separate splash route, GSAP or 3D model files. Project sculptures use CSS and Framer Motion. Achievements are in About and experience details. The existing data and space theme are intact.

## Findings

The count groups related symptoms by cause. Of 20 findings, 11 major and 7 minor findings were addressed. One major and one minor finding remain open. No critical vulnerability or release-blocking build failure was found.

| # | Severity | Finding and disposition |
|---|---|---|
| 1 | Major | A transparent fixed dismiss button covered every project panel after animation. The backdrop now dismisses only on a direct click. |
| 2 | Major | Clicked buttons did not consistently receive focus in WebKit. Project dialogs now restore the actual opener, trap Tab and Shift+Tab, lock page scrolling and release on history changes. |
| 3 | Major | The mobile menu relied on header focus for Escape and blur. It now handles outside interaction, Escape, hash navigation and breakpoint changes. |
| 4 | Major | Percentage observation margins and multiple intersections made the active section unreliable. The current section follows a viewport reference line, including the end of the page. Initial fragment loads find their target after mount. |
| 5 | Major | Dimmed About text failed contrast checks. The torch starts on mouse interaction, with a brighter base layer and a readable keyboard and touch view. The original beam size and falloff remain. |
| 6 | Major | WebGL detection could block the UI thread. A short-lived worker prepares the GPU where supported. The actual canvas verifies availability. The CSS moon remains visible during startup. |
| 7 | Major | Context loss lacked application-level fallback and redraw handling. Scenes now pause, expose the fallback, and resume after restoration. |
| 8 | Major | Reduced motion could be stale after an OS preference change. Live subscriptions control parallax, project effects and demand rendering. Offscreen, hidden and modal-covered scenes can sleep. |
| 9 | Major | A stalled form request could disable the form indefinitely. Added cancellation, a 15-second timeout, a concurrent request guard, retained input on failure and a safe retry. |
| 10 | Major | Form validation accepted malformed domains and had no field limits. Added browser checks and bounds of 100, 254 and 5,000 characters for name, email and message. Provider errors stay out of the UI. These client checks cannot enforce server-side limits. |
| 11 | Major | Full Three.js registration produced an 874 kB chunk. Explicit scene registration and separate renderer and core chunks reduced shipped code without removing the interactive scenes. |
| 12 | Minor | Each skill and the central sun used a separate sphere. They now share one geometry with cleanup. Both scenes share the same local texture loader. |
| 13 | Minor | Interrupted drags could leave stale input. Blur and cancelled capture clear velocities, and hidden skill meshes cannot be selected. |
| 14 | Minor | The shortest phone clipped the first actions at the fold. Responsive spacing, a shorter landscape hero, wrap guards, modal sizing and a stronger header gradient improve readability. |
| 15 | Minor | Accessible names missed visible labels, decorative icons were exposed, and date ranges used invalid time markup. Corrected semantics and skip-link focus. |
| 16 | Minor | Both résumé links forced download. The hero downloads the PDF and the footer opens the same file in a new tab. |
| 17 | Minor | Canonical, structured data, social image, sitemap and robots metadata were incomplete. Added the existing live portfolio URL, supplied profile links and a screenshot of the actual hero. |
| 18 | Minor | No project-level Vercel header or immutable asset policy was defined. Added response headers, ignored local Vercel state and limited long caching to fingerprinted assets. |
| 19 | Minor · open | React Three Fiber 9.8.2 still creates a deprecated Three.js Clock. It is a library warning, also present in 9.6.1. No suppression or dependency patch was applied. |
| 20 | Major · open | Mobile performance varies with simulated CPU and graphics startup. Profile a physical mid-range phone before promising a performance target. |

## Files and rationale

| Files | Change |
|---|---|
| `package.json`, `package-lock.json` | Added the test script and Playwright 1.66.1 as a development dependency. Updated Fiber 9.6.1 to 9.8.2 and locked Vite 8.4.4 to 8.4.6. Transitive changes include its-fine, scheduler, Rolldown, its platform packages and Oxc types. No major upgrades. |
| `vite.config.js`, `vercel.json`, `.gitignore` | Chunking, response headers, public asset caching and local metadata exclusion. |
| `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/social-preview.jpg` | Search and sharing metadata, discovery and hero preload priority. |
| `src/components/layout/AppShell.jsx`, `src/index.css` | Navigation, header, breakpoints, focus, contrast, dialogs and visual fallbacks. |
| `src/components/sections/About.jsx`, `Hero.jsx`, `SkillsGalaxy.jsx`, `Contact.jsx` in the same folder | Torch input, motion preferences, stable cameras, labels, résumé access and form behavior. |
| `src/components/sections/ProjectsUniverse.jsx`, `projects/ProjectCard.jsx`, `projects/ProjectModal.jsx` | Dialog triggers, interaction, accessibility and motion. The last two paths are relative to the sections folder. |
| `src/components/experience/Experience.jsx` | Semantic duration labels. |
| `src/components/canvas/SceneCanvas.jsx`, `createScene.jsx`, `prepareWebGL.worker.js`, `MissionScene.jsx`, `useMoonTexture.js` in the same folder | Renderer lifecycle, resizing, first context, selective imports, shared moon texture and fallback. |
| `src/components/sections/skills/SkillGalaxyScene.jsx` | Shared resources, picking and cleanup. |
| `src/hooks/useModalFocus.js`, `useOrbitInput.js`, `useReducedMotion.js` in the same folder | Focus return, scroll restoration, input reset and live motion settings. |
| `tests/portfolio.test.js`, `README.md` | Repeatable tests and instructions for browsers, builds and domain changes. |
| `review/production-audit.md` and accompanying screenshots | Local verification record, excluded from the production site. |

## Measurements

Lighthouse 13.9.1 ran in headless Chrome against the local Vite production preview. These are individual simulated runs. The desktop baseline used the unmodified working tree. The mobile baseline used an isolated copy of the starting Git revision with the original runtime dependencies and no local form key. The final build used the configured local key. No forms were submitted to a live service.

| Metric | Desktop before | Desktop final | Mobile before | Mobile final |
|---|---:|---:|---:|---:|
| Performance | 70 | 98 | 63 | 69 |
| Accessibility | 96 | 100 | 99 | 100 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 91 | 100 | 91 | 100 |
| First contentful paint | 0.2 s | 0.2 s | 1.6 s | 0.8 s |
| Largest contentful paint | 0.5 s | 0.5 s | 2.6 s | 2.2 s |
| Speed Index | 1.4 s | 0.8 s | 4.6 s | 2.8 s |
| Total blocking time | 1,040 ms | 130 ms | 5,930 ms | 3,090 ms |
| Cumulative layout shift | 0 | 0 | 0 | 0 |

An intermediate desktop run reached 100 performance with 80 ms blocking time. Two intermediate mobile runs scored 67 and 68. The final numbers above reflect the last tested build. Hardware, emulation and graphics startup affect results. The mobile 90 target remains unmet. The largest remaining simulated mobile task was unattributed. The lab results cannot establish real-user INP, device battery life or production latency.

| Vite output | Before | Final |
|---|---:|---:|
| Total emitted JavaScript across all scenes, including worker | 1,244,677 bytes | 1,064,452 bytes |
| Largest minified JS chunk | 873.84 kB | 363.44 kB |
| Entry JS, gzip as reported by Vite | 116.29 kB | 116.83 kB |
| CSS, gzip as reported by Vite | 7.12 kB | 7.32 kB |
| Requests for the moon in desktop Lighthouse | 2 including a small revalidation | 1 |

Total built JavaScript fell by 180,225 bytes, about 14.5%. Entry JS and CSS grew slightly. The main reduction came from the lazy graphics code. Neither scene needs a new model file or external font.

## Verification checklist

| Result | Evidence |
|---|---|
| ✅ Passed | `git status --short` initially clean. Reviewed tracked changes and new files. `git diff --check` passed. Git may emit Windows line-ending conversion notices. |
| ✅ Passed | `npm ci`, `npm ls --depth=0` and `npm audit` with the final dependency set. Zero known advisories returned. `npm outdated --depth=0` also identified optional upgrades. No forced resolutions or major updates. |
| ✅ Passed | `npm run lint` uses Oxlint. `npm run build` produced a static `dist` with no size warnings. `npm run preview -- --host 127.0.0.1 --port 4187 --strictPort` served it locally. |
| ✅ Passed | `npm test` and the same suite with `TEST_BROWSER` set to Chrome, Edge, Firefox or WebKit. Tests cover navigation, modal hit testing, Tab wrapping, focus return, Escape, backdrop dismissal, skill selection, experience, validation, simulated rejection and retry. |
| ✅ Passed | Local page responses carried the five shared security headers. The CSP permits the existing Web3Forms connection and inline styles for motion. The repository contains the example environment file. Separate tests confirmed a timed-out request preserves the message and an isolated build without the key reports the form as unavailable without sending data. No private credentials were identified in the inspected sources. The browser receives the public submission key by design. |
| ✅ Passed | The desktop axe scan found no violations. Keyboard and touch checks covered the menu, scroll anchors, Back, Forward, reload, footer, mail links, PDF tab and PDF download. |
| ✅ Passed | Headless Chrome with WebGL tested moon and skill dragging, canvas resize, moving planets, direct skill selection, all 12 choices, reset, the three experience disclosures, project tilt and modal interaction. Reduced motion stopped idle draws and responded to interaction. Simulated context loss recovered. |
| ✅ Passed | The torch center tracked a fixed cursor within one CSS pixel at three scroll offsets. The original radius ranges from 225 to 275 CSS pixels. The keyboard and touch versions expose readable text. |
| ✅ Passed | Both project repositories, both live project URLs and the GitHub profile returned HTTP 200. Unspecified project URLs remain absent. The supplied portfolio URL also returned the expected page title, so it was used as the canonical URL. |
| ⚠️ Needs attention | The upstream clock warning and the two automated profile checks. LinkedIn returned 999 and LeetCode returned a 403 challenge. Verify those two profiles in a normal session. |
| ⬜ Not tested | Real message delivery, production Vercel settings and CDN caching, physical devices, native Safari, assistive technology sessions, field Core Web Vitals and sustained GPU memory profiling. No TypeScript configuration, typecheck script or ESLint script exists in this JavaScript project. |
| ❌ Failed | The mobile performance score fell short of the requested 90 target. No functional regression remained in the completed local checks. |

### Browser coverage

The responsive sweep used reduced motion and simulated missing WebGL to test fallback behavior independently of GPU support. Chrome, Edge, Playwright Firefox and Playwright WebKit each ran at 320×568, 360×800, 375×812, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1280×800, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440 and 844×390. It checked widths, action overlap, navigation, dialog bounds and link reachability, along with console errors and failed requests. Full animated and WebGL tests were separate Chrome runs. WebKit on Windows does not verify Safari on an iPhone.

### Deployment notes

- Confirm the public Web3Forms key in Vercel and check the project domain if a custom domain supersedes the supplied Vercel address. The README lists every place to update.
- Check the live preview headers, cached assets and résumé after the next authorized deployment. The local preview applies the global rules. The deployed cache rule still needs verification. The header format follows [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json#headers). See [OWASP HTTP header guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) for the defensive settings.
- Prioritize an on-device trace of the first mobile paint, GPU initialization and shader compilation. Recheck the clock warning when Fiber updates. The unused `MissionBriefing.jsx` and earlier images under `review/` were preserved. They are absent from the production bundle.

### Screenshots

- [Home after drag at 1280×800](audit-realhome.jpg)
- [About torch at 1280×800](audit-realabout.jpg)
- [Touch hero at 390×844](audit-touchhome.jpg)
- [Touch galaxy at 390×844](audit-touchskills.jpg)
- [Project dialog at 320×568](audit-chrome320modal.jpg)
- [Projects at 768×1024](audit-chrome768projects.jpg)
