# Mr. Sushi

Website for Mr. Sushi, Yerevan. React, Redux Toolkit and Vite, plain CSS.

```bash
npm install
npm run dev
npm run build
```

Pages: `/` home, `/menu`, `/menu/:id` one dish, `/sets`, `/order`. Routes are in `src/site/main.jsx`.
The host must send every address to `index.html`; `vercel.json` does this on Vercel.

- `src/content.js`: dishes, sets, prices and the Instagram account. Edit this to change the menu.
- `src/site/`: the website. `pages.jsx` holds the pages, `shoal-engine.js` the stick fish, `cutting.js` the two scroll scenes (roll and fish), `Rice.jsx` the rice and wasabi, `site.css` the colours.
- `src/sections/`: the order ticket and the add/remove counter.
- `src/store/`: the order, kept in the visitor's browser.
- `src/studio/media.js`: the dish photos. They are stock stand-ins to replace before launch.

Two earlier designs open with `npm run dev` only and are not part of the build:

- Option 1, drawn koi pond: http://localhost:5180/option-1.html (`src/App.jsx`, `src/pond/`)
- Option 2, photographic: http://localhost:5180/option-2.html (`src/studio/`)
