# Developing

`app/index.html` is generated. The source lives in `source/`:
`body.html`, `ui.js` (core), `nav.js`, `stage.js` (shell), `home.js`, `live.js` (Gravwell API), `ana.js` (Logbot), `logs.js`, `case.js`, `auto2.js` (automation designer), `ai2.js` (Ask AI), `cert.js`, CSS files, and `real.json` (sample data).

`source/build.mjs` inlines everything into one file. It expects fonts and a few assets next to it as in the original working folder, so treat `app/index.html` as the shipping artifact and `source/` as the readable reference.

To rebuild the setup guide after changing the app fonts: `node setup/build-setup.mjs`.
