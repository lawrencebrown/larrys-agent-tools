# Design checker

`design-check.js` checks a page against `skills/design-rules/SKILL.md`. It reports weights, type sizes, contrast, colour, pills, gradients, glass, heavy shadows, native selects, triangle toggles, icons in boxes, icons on labelled buttons, left accent stripes, nested radii, off-grid spacing, nested scroll areas, sideways scrolling, and phone problems such as small touch targets, small input text and a sidebar that stays open.

It only reads the page. Run it on each screen at 1280px and at 375px.

1. Optional: set options to match the project's `DESIGN.md`:
   ```js
   window.DESIGN_CHECK_OPTIONS = { sizes: [12, 14, 16, 20, 24], weights: [400], colour: false, chips: false, grid: 4 }
   ```
2. Run the script: paste it into the browser console, run it with a browser tool, or pass it to Playwright's `page.evaluate`.
3. It returns `{ summary, findings }` and prints a table. Each finding has the rule, a detail, a count and up to three example elements.

It cannot judge layout quality, copy, or whether the right things stand out. Look at the screens for those.
