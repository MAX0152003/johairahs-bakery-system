# React rails on the existing bakery app

The host is a static ES-module application (`app.js`, `index.html`, root CSS and `scripts/build-public-v454.cjs`). It had no React renderer, Tailwind build, TypeScript configuration, or shadcn aliases. React is installed only for the two opt-in rails; the existing app remains the source of permissions, photos, prices, catalog search, and account actions.

| Purpose | Path |
| --- | --- |
| Reusable UI source | `components/ui/product-rail-gallery.tsx` and `components/ui/team-lanyard-rail.tsx` |
| Scoped skin and shadcn CSS entry | `styles/rail.css` |
| Props, mount lifecycle, and safe sample entry | `rails/entry.tsx`, `rails/demo.tsx` |
| Configuration | `tsconfig.json`, `vite.rails.config.ts`, `components.json` |
| Public output | `public/react-rails/bakery-rails.mjs` |

`components/ui` is a repository convention, not a React requirement. The `@/components/ui` alias tells TypeScript, the Vite resolver, and shadcn where reusable component sources belong. Keep store-specific data mapping in the host, not inside reusable components. Tailwind scans only `components/ui` and `rails`; the compiled stylesheet stays inside a shadow root so Tailwind’s resets cannot touch legacy pages.

## Local setup

Use Node 22 or 24, then run:

```sh
npm ci
npm run rails:check
npm run rails:build
npm run build
npx --yes http-server public -p 4173 -c-1
```

Open `http://localhost:4173/rail-preview.html` for both rails with sample data. To test the actual Catalog, Team & Access, My Profile, or the Cashier header, use the normal sign-in on the bakery app. The new display is enabled by default for eligible signed-in screens; no query parameter is needed. Do not use real accounts on a local test server that is not already configured for them.

For a separate new Vite/React/TypeScript app, use the [Vite setup in shadcn/ui](https://ui.shadcn.com/docs/installation/vite): install `tailwindcss` and `@tailwindcss/vite`, configure the Vite plugin and the `@/*` alias, import Tailwind in the stylesheet, then run `npx shadcn@latest init`. This repo already has `components.json` and a local build. Do not rerun init on the bakery checkout just to use these rails or replace its existing CSS. React and React DOM are the only runtime libraries these two components use. The components use their own inline shapes and controls, so there is no icon-package or context-provider requirement.

## Data and interactions

- The opt-in Staff Catalog hero floats the product photos with soft shadows, no rail or hangers. It receives up to eight image-backed results from the existing filtered catalog. It uses approved photo selection, reviewed cutouts, current selling prices, and existing back/side photos only where available. It does not manufacture back photos or replace the full catalog below it. If the island does not load, the existing rack remains visible.
- The opt-in Team & Access rail shows active Staff already visible to the owner. Management stays in the existing roster. My Profile shows just the signed-in user's name, role, and existing avatar. Cashier opens that same badge from an optional header button; it does not move Scan, cart or payment controls. Badges are not credentials, change no permissions, and have no functional QR codes or account identifiers.
- The public sample contains approved product images already hosted by the project and fictional staff badges, never private customer or staff data. Missing portraits use a silhouette instead of an unrelated stock portrait.
- Desktop uses the arranged rail and mouse interaction; narrow layouts use swipe/select and leave vertical scrolling to the page. Keyboard navigation, visible focus, badge flip, and reduced-motion behavior are supported. Autoplay is off in the bakery integration. Review workspaces use a neutral palette with a single sage accent. Repeated department/role labels and ornamental boxes are reduced without hiding Offline, payment statuses, fields, or controls.
- The supplied illustrations and physics were adapted to the bakery UI and its safety/accessibility needs, not copied pixel-for-pixel. The original visual references are the 21st Product Rail Gallery and Team Lanyard Rail by DHxWhy.
