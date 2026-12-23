# ZenFit — Fitness & Wellness Website

Multi-page Vite website with consolidated stylesheets, clean ES modules, and three interactive React + Framer Motion sections (`community-testimonials.jsx`, `programs-app.jsx`, and `wellness-hero.jsx`).

## Run locally

```bash
npm install
npm run dev
```

Or double-click `START-ZENFIT.bat` on Windows.

## Production build

```bash
npm run build
npm run preview
```

All 12 HTML pages, stylesheets, scripts, and local assets are bundled into `dist/`.

## Project structure

- `*.html` — 12 pages (`index`, `programs`, `program-detail`, `wellness`, `trainers`, `about`, `membership`, `free-trial`, `journal`, `article`, `contact`, `legal`)
- `css/` — 7 consolidated stylesheets (`core.css`, `chrome.css`, `home.css`, `pages.css`, `programs.css`, `wellness.css`, `trainers.css`)
- `js/` — 4 core modules (`main.js`, `home.js`, `journal.js`, `trainers.js`) + 3 React/Framer Motion islands (`community-testimonials.jsx`, `programs-app.jsx`, `wellness-hero.jsx`)
- `assets/images/` — 31 active local images (unused images and 3D model files removed)

## Notes

- Forms validate inline and generate a pre-filled `mailto:hello@zenfit.in` draft link so visitors can send messages without leaving the page unexpectedly. Connect a backend or form API before production launch.
- Testimonials on the homepage are sample entries—replace them with verified member feedback before launch.
