# Design

Pixel-art portfolio for Putu Adip, a frontend developer from Bali. Reference: jalovectadeas.cz, with its own scenes and character.
Dial: ENERGY 3 / RHYTHM 2 / MOTION 2

- **World:** Bali rice terraces. Midday in the hero, the same view at sunset in the contact section, so the page runs from day to evening.
- **Color** (`src/index.css`): paper `#f5f1e4`, ink `#1c2431`, one accent, rice green `#4f7012` (5.1:1 on paper). Other colors live only in the scenes and project screenshots.
- **Type:** Jersey 15 for headings, buttons and labels because it is drawn on the same pixel grid as the art. Instrument Sans for reading text. Both are self-hosted.
- **Voice:** pixel-font text is lowercase, reading text is in normal sentence case.
- **Shape:** `.px` draws the stair-stepped corner. It is used for controls, chips and frames.
- **Signature:** Adip in sunglasses, in the logo and walking toward the mouse in the hero. Drawn as a character grid in `src/components/Avatar.tsx`.
- **Motion:** only the walk and button presses. The walk is off for touch and `prefers-reduced-motion`.
- **Projects:** leave out `url` when a project is not online. Never link to `#`.
- **Scenes:** `src/assets/art/bali-*.webp`, generated with Canva AI (design `DAHe1D-w5GM`).
