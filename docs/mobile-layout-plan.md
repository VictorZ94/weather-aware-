# Phone layout: map first, panel as a bottom sheet

## Context

At phone width (measured at 390 × 844) the panel is stacked above the map and the whole page scrolls. With a plan loaded the page is 1834 px tall: the map starts at 1116 px and the forecast slider only appears after scrolling past the form and every route card. The hide/show control is a side tab halfway down the map, so it can't be reached without scrolling past the panel, and its left/right arrow makes no sense when the panel is above. The legend also covers about a quarter of the small map.

Goal below the `md` breakpoint (900 px, the split the layout already uses): the map and slider always fill the screen and never scroll away; the panel is a bottom sheet the driver opens and closes with one tap. Desktop stays exactly as it is.

## Layout (`src/App.tsx`)

- `const isPhone = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true })` (`noSsr` so the first render already has the right answer).
- Move the panel contents (title, `TripForm`, `ErrorAlert`, `WarningBanner`, `RouteCardList`) into a local `panel` element so both layouts render the same thing.
- **Desktop (`md` and up)**: unchanged — the side `aside`, the side tab toggle, the hint pill.
- **Phone**: the root is `100dvh` with `overflow: hidden`, a column of the map area (`flex: 1`) and the `ForecastSlider` beneath it. The panel goes in a new `BottomSheet` placed **over** the bottom of the map area (absolute, so the map's size never changes; MapLibre then never has to re-fit after a resize). The side tab and the "Plan a trip…" pill are not rendered on phones (the sheet header says it instead).

## New `src/components/layout/BottomSheet.tsx`

- Props: `open`, `onToggle`, `title`, `subtitle?`, `children`.
- A header bar that is one full-width button: a small drag-handle line, the title (and subtitle), and an expand/collapse chevron; `aria-expanded` and `aria-controls` on it.
- Below it, the body inside MUI `Collapse`: `maxHeight` `65dvh` (enough to keep a strip of map visible), scrolls inside (`overflowY: auto`), so a long list of cards never pushes anything off screen.
- `Paper` with rounded top corners and a shadow, `zIndex` above the legend and map controls.

Header text:
- no plan yet: "Plan a trip";
- open: "Safe route planner";
- closed with a plan: the selected route's name, plus "Recommended" when it is, and the subtitle "Tap to change trip or route".

## When the sheet opens and closes

- Starts open (the form is needed first).
- When a new plan arrives on a phone, it closes, so routes and slider are visible. This uses the existing set-state-during-render block in `App.tsx` that already resets the selected route and hour.
- When a new error arrives, it opens, so the error and any field messages are visible (same pattern, tracking the last error shown).
- Tapping a route line on the map still selects it; the closed header then shows that route's name.

## Map (`src/components/map/RouteMap.tsx`, `RiskLegend.tsx`)

- `fitBounds` padding on phones: 30 px at the sides, 80 px at the top (clear of the folded legend button) and 110 px at the bottom so the routes are not hidden under the closed sheet header. Desktop keeps 60 px all round.
- `RiskLegend` on phones starts folded as a small "Risk" button at the top left; tapping it opens the full legend (with the sampling caption), tapping its header folds it again. On desktop it is always open, as now.

## Notes

- Crossing the 900 px line (e.g. rotating a tablet) opens the panel again and remounts it, so typed but unsubmitted form fields reset; the shown plan stays (it lives in `usePlanTrip`).
- No change to the API, to Django, or to how anything is computed.
- Save this plan as `docs/mobile-layout-plan.md`. Work goes on a new branch from `remove-test-code` (it builds on that branch's files); nothing is committed unless you ask.

## Verification

- `npm run lint` and `npm run build`.
- Playwright at 390 × 844 against my own Vite on another port and your Django on 8000, with screenshots:
  - page does not scroll (`scrollHeight` = viewport height) before and after a plan;
  - sheet open at start; plan Kansas City → Omaha: sheet closes, routes and slider visible, header shows the recommended route; tap header → cards visible and scroll inside the sheet; tap a card → map selection changes;
  - legend folded, opens on tap;
  - an error (e.g. same origin and destination) re-opens the sheet.
- Same flow at 1400 × 900: layout identical to today.

## Found while testing

- The forecast slider appears in the same render as the first plan and shrinks the map, but MapLibre notices the new size only after `fitBounds` has run, so routes were fitted to the old, taller map and ran under the sheet header (and, by less, past the bottom edge on desktop). `RouteMap` now calls `resize()` before `fitBounds`.
