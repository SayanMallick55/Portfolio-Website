# Sayan Mallick's portfolio

A single-page React portfolio built with Vite, Tailwind CSS, Framer Motion, and React Three Fiber.

## Local development

Use Node.js 22.12 or later and run `npm ci`. Copy `.env.example` to `.env` and set `VITE_WEB3FORMS_ACCESS_KEY` to the public submission key for the contact form. Vite embeds this value in the browser build.

Run `npm run dev` for development, `npm run lint` for static checks, and `npm run build` to produce the static site in `dist`. Run `npm run preview` to serve the production build locally.

The lunar texture in `public/moon.jpg` comes from the [NASA Scientific Visualization Studio CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/). The self-hosted Manrope variable font uses the SIL Open Font License in `public/manrope-license.txt`.

## Vercel

Use the Vite preset, the repository root, the build command `npm run build`, and the output directory `dist`. Configure the form key in the intended Vercel environment before building.

Project records, experience, skills, and social destinations live in `src/data`. The downloadable PDF lives in `public/resume`.
