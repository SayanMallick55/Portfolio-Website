# Sayan Mallick's portfolio

A single-page React portfolio built with Vite, Tailwind CSS, Framer Motion, and React Three Fiber.

## Local development

Use Node.js 22.12 or later and run `npm ci`. Copy `.env.example` to `.env` and set `VITE_WEB3FORMS_ACCESS_KEY` to the public submission key for the contact form. Vite embeds this value in the browser build.

Run `npm run dev` for development, `npm run lint` for static checks, and `npm run build` to produce the static site in `dist`. Run `npm run preview` to serve the production build locally.

## Browser regression checks

Run `npx playwright install chromium --only-shell` once, then `npm run build` and `npm test`. The suite serves the current build on localhost, forces the WebGL fallback and reduced motion, and intercepts form requests. Supply a dummy nonempty form key at build time to exercise the simulated failure and success paths without a real key. An empty key tests the unavailable state.

Set `TEST_BROWSER` to `chrome` or `msedge` to use those installed browsers. For Firefox or WebKit, run `npx playwright install firefox webkit` and set `TEST_BROWSER` to `firefox` or `webkit`. The default is Playwright Chromium.

Check the animated scenes separately with WebGL enabled. Drag the moon and skill planets, select and reset a skill, resize the window, and change the system motion preference. On a desktop with a mouse, scroll through About while keeping the pointer still to check the beam stays centered.

## Assets

The lunar texture in `public/moon.jpg` comes from the [NASA Scientific Visualization Studio CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/). The self-hosted Manrope variable font uses the SIL Open Font License in `public/manrope-license.txt`.

## Vercel

Use the Vite preset, the repository root, the build command `npm run build`, and the output directory `dist`. Configure the form key in the intended Vercel environment before building.

The preview server applies the site-wide headers from `vercel.json`. Only fingerprinted assets under `/assets/` receive the long cache lifetime on Vercel. If the production domain changes, update the addresses in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and the portfolio entry in `src/data/projects.js`. Replace `public/social-preview.jpg` with a current hero screenshot after major visual changes.

Project records, experience, skills, and social destinations live in `src/data`. The downloadable PDF lives in `public/resume`.
