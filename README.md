# Sushivesla, Yerevan

Website for сушивёсла (Sushivesla), 5 Mashtots Avenue. React, Redux Toolkit and Vite, plain CSS.

```bash
npm install
npm run dev
npm run build
```

Pages: `/` home, `/menu`, `/menu/:id` one dish, `/order`. Routes are in `src/vesla/main.jsx`.
The host must send every address to `index.html`; `vercel.json` does this on Vercel.

Everything is in `src/vesla/`:

- `menu.json`: dishes, prices in AMD and descriptions, copied from yerevan.sushivesla.org on 26 December 2026. It does not update itself. Photos are in `public/menu/`, named by dish id.
- `text.js`: every word of the interface in Armenian and English, the phone number and links.
- `store.js`: the order, the language and the delivery terms.
- `Wheel.jsx`: the prize wheel in the header, one spin a day per browser. Prizes and their odds are `PRIZES` and `SLICES` in `store.js`. Nothing checks a prize on a server, so staff should treat it as a promise, not a voucher.
- `betta.js`: the brandbook fish. `public/fish.webp` is its photo, merged from three pages of the brandbook PDF; WebGL bends it as it swims. `Swim.jsx` moves it over the page.
- `Water.jsx`: the light on the blue areas, with rings that follow the pointer.
- `Home.jsx`: the home page scenes.
- `Logo.jsx`: the logo outlines from the brandbook PDF.
- `vesla.css`: brand colours and layout. The brandbook allows the fish only on white and blue, so other colours cover it.

The brand typeface, Gilroy, is commercial. Montserrat and Noto Sans Armenian stand in for it.

Earlier designs open with `npm run dev` only and are not part of the build: `/option-1.html` (drawn koi pond, `src/pond/`), `/option-2.html` (photographic, `src/studio/`) and `/option-3.html` (stick fish, `src/site/`).

## Languages, fish and wheel

- Languages: Armenian, Russian, English. Interface words are in `src/vesla/text.js`; dish names (`hy`, `ru`, `en`) and descriptions (`text`) are in `src/vesla/menu.json`. The copied order list always uses the Armenian names.
- `lanes.js` finds the empty stripes between words, prices and buttons. The fish swims only inside them.
- `wheel3d.js` is the prize wheel in three.js, loaded when somebody opens it. `public/wheel-face.webp` and `public/wheel-rim.webp` are pictures of that same wheel for the header. Prizes are set in `store.js`.
