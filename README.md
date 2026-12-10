# Select Lounge — Digital Menu

An interactive à la carte menu for Select Lounge, a shisha lounge. It's a frontend-only Next.js app, statically prerendered and deployed on Vercel.

## Features

- **Editorial, brand-led UI.** The iridescent logo is redrawn as an animated vector, set in Fraunces and Inter on a dark theme.
- **Search and filter.** Search covers names, tasting notes and descriptions, ignores accents, and highlights matches. Combinable profile filters (Fruity, Iced, Sweet…) narrow the list.
- **Shareable state.** The query, filters and layout live in the URL (`?q=ice&tags=fruity&view=list`).
- **Grid / list layouts**, with a sticky tier navigation that uses scroll-spy.
- **Build-a-mix.** An accessible modal for the "Mix of 2 flavours" option, with eligibility rules taken from the data.
- **Selection tray.** Guests can collect what they'd like and show it to their host. The tray stays in `localStorage`, and stored data is checked before it's loaded.
- **Accessibility.** The dialogs use native `<dialog>`, so they get a focus trap and Esc to close. The page also has a skip link, ARIA states on toggles, live result counts, visible focus rings, `prefers-reduced-motion` support, and the `/` shortcut to focus search.
- **SEO.** The full menu ships in the static HTML, with `schema.org/Menu` JSON-LD, Open Graph metadata and an SVG favicon.

## Architecture

```
app/                 Root layout (fonts, metadata, providers) and the static home page
components/
  brand/             Vector logo mark + wordmark
  menu/              MenuExplorer (client island), TierSection, FlavourCard, MixBuilder
  selection/         SelectionProvider (context + reducer) and the drawer UI
  ui/                Icon set, search highlighter
lib/
  menu-data.ts       Single source of truth for the menu, plus derived indexes
  types.ts           Domain types (money stored as integer pence)
  filter.ts          Pure filtering logic
  selection.ts       Pure reducer + selectors + runtime validation
  url-state.ts       useSyncExternalStore-based URL params store
  hooks.ts           useScrollSpy, useHotkey, useIsStuck
  structured-data.ts schema.org JSON-LD
```

**Key decisions**

- **Logic stays framework-free.** Filtering and the selection reducer are pure functions with unit tests. The React components are thin views over them.
- **The URL store avoids `useSearchParams`.** On a static route, `useSearchParams` makes the subtree render only on the client, which drops the menu from the prerendered HTML. A small `useSyncExternalStore` store has an empty server snapshot, so the server renders the default view and the client reads the real URL after hydration.
- **Money is stored in pence** and formatted with `Intl.NumberFormat("en-GB")`.
- **No runtime UI dependencies** beyond React and `clsx`. Icons are inline SVG. Fonts are self-hosted with Fontsource, so there are no third-party font requests.

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static production build
npm test           # Vitest unit tests (data integrity, filtering, reducer, formatting)
npm run lint       # ESLint (next/core-web-vitals + typescript)
npm run typecheck  # tsc --noEmit, strict + noUncheckedIndexedAccess
```

## Editing the menu

All content lives in `lib/menu-data.ts`. To add a flavour, add an object to a tier's `flavours` array. The navigation, filters, mix builder, JSON-LD and stats all update from it. The integrity tests catch duplicate ids, unknown tags and prices out of order.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Vitest.
