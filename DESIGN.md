# Design

3D portfolio for Putu Adip, a frontend developer from Bali. Reference, chosen by the owner: david-hckh.com. Layout, scroll choreography and palette follow it. Every model, picture and sound here is Adip's own or made in code; nothing is copied from that site.
Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

- **Story:** Adip waves from his desk, stands up as the page scrolls, steps onto a pedestal and turns into a hologram while his facts appear. At the end he naps next to a pile of parcels until the contact section is in view.
- **Color** (`src/index.css`): paper `#f5efe6`, ink `#2d2a24`, navy labels `#263c70`, one accent, orange `#ff8400`. The about scene is blue `#002474` with cyan lines. Text on orange is ink, because white on it is only 2.4:1.
- **Type:** Urbanist for everything you read, its round shapes match the clay models. VT323 for labels and the hologram, as the machine's voice. Both are self-hosted.
- **Character** (`src/scene/adip.ts`): from Adip's portrait. Cropped dark hair, black sunglasses, brown open-collar shirt, cream trousers. The pixel face (`src/components/Avatar.tsx`) stays as logo and preloader.
- **Room** (`src/scene/room.ts`): his camera, his portrait on the corkboard, the rice terraces in the frame, a tube chair like the one in the portrait.
- **Motion:** scroll position drives the scenes (`src/scroll.ts` measures, `src/scene/stage.ts` draws). `prefers-reduced-motion` turns off smooth scrolling, idle movement and transitions. Without WebGL the text stays on flat colors.
- **Sound** (`src/sound.ts`): off until asked for, synthesized in the browser.
- **Projects** (`src/projects.ts`): each has a page at `#/project/<slug>` with its own colors. Leave out `url` when a project is not online.
