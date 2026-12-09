---
name: design-rules
description: Rules for any user interface work. Use before you design, build, restyle or review a screen, page, component, prototype or front-end code, in any framework.
---

# Design rules

Follow these rules in all interface work. A rule changes only when the user says so for this task.

## How to work

The first version should look like a strong wireframe: good bones, little decoration. The user then adds the look on purpose, step by step.

### Stop and ask before you write any code

Send the user one message with these questions. Give your suggested answer for each, so they can reply “yes to all”. Then wait for the answer.

1. Typeface. Suggest one that suits the product, or the system font.
2. Colour. Greyscale only for now, or can you use colours they give you?
3. Categories. For each set of values people scan or filter by (such as status, priority and tags), how should they look: plain text, an icon from the project’s set, or chips? Say which you suggest and why.
4. Standing out. Which items must people spot at a glance (such as urgent tickets or errors), and how should they stand out?
5. Conflicts. Anything in the request that a rule below would ban but the content seems to need. Name the rule and ask whether to break it here.

Ask once. Do not stop again for small choices: pick the plain default and note it. If nobody can answer (you are running unattended), use your suggested answers and list them when you finish.

### While you build
- When people need to tell items apart at a glance, do not leave them as the same grey text. Use what the user chose in question 4. If they chose nothing, use the lightest fix that works, in this order: position and grouping, text shade and size, then an icon from the project’s set.
- Delete starter template files (sample pages, logos, demo styles) that the project does not use.
- Build only what the user asked for. Do not add pages, navigation items, “coming soon” items, features, stats or sections nobody asked for. If something seems missing, list it as a suggestion when you finish.
- Write your design decisions and the user’s answers in a short `DESIGN.md` in the project: typeface, type scale, text greys, spacing scale, corner radius, breakpoints, and how categories look. Follow it on every screen.
- When you finish, work through “Before you finish” at the end of this file.

## Don'ts

### Copy
- Do not add microcopy (helper text, taglines, filler). Use only the text the user gave or the interface needs.
- Do not write marketing filler such as “Supercharge your workflow” or “Powered by AI”. Say the specific thing. If a sentence could sit on any other product, cut it.
- Do not pack screens with text and extra detail. Show the few facts the person needs. Put the rest one step away.
- Do not invent testimonials, quotes, ratings, customer counts, results or certifications (such as SOC 2 or GDPR). Leave them out until the user gives real ones.

### Type
- Do not use bold or heavy font weights. Use regular weight and show hierarchy with shades from black to dark grey.
- Do not use serif typefaces. Use a sans-serif.
- Do not set one word of a heading in italic serif to highlight it. Set the whole heading in one style.
- Do not use monospace fonts. Use the same sans-serif as the rest of the interface.
- Do not use all caps or small caps. Use sentence case.
- Do not use very large display type inside an interface. Keep interface headings close to body size.
- Do not invent font sizes, such as 12.5px or 13.5px. Write down a short type scale and use only those sizes.
- Do not default to Inter. Use the typeface the project names. If it names none, ask.

### Colour
- Do not choose colours. Use greyscale until the user gives you colours.
- Do not use gradients, glows or glowing orbs. Use flat fills.
- Do not use glass (frosted, see-through) cards. Use solid surfaces.
- Do not make a dark theme the default. Start light. Add dark only when asked.

### Icons
- Do not draw your own icons. Use icons from an existing icon set (from its repository or package).
- Only add an icon to a button when the button has no text label, such as close, add or search. Buttons with a text label have no icon.
- Do not put a border or a rounded box around icons. Show the icon on its own.
- Do not use emoji or sparkle icons as icons. Use a plain label, or an icon from the project’s set.

### Layout
- Do not add a coloured accent stripe on the left edge of cards, notes or quotes. Use a plain surface. Let the text carry the meaning.
- Do not put cards inside cards. Use one surface and separate its parts with space.
- Do not make rows of three or six identical feature cards. Use a plain list, or show the product itself.
- Do not use blocky bento grids. Use a simple layout that follows the content.
- Do not centre everything. Align text to the left. Centre only single short items.
- Do not put a scroll area inside another scroll area. Let the page scroll once.

### Components
- Do not add chips or pills unless the user said yes to them (question 3). Until then, write the values as plain text.
- Do not use a triangle toggle arrow to hide content, forms or controls. Show the content. If it must be hidden, use a plain text button that says what it shows.
- Do not draw a horizontal line beside a label, title or header. Let space separate the sections.
- Do not use the browser’s native select dropdown or its default arrow. Use a styled dropdown, like the shadcn Select (ui.shadcn.com/docs/components/base/select): a button that shows the current value with a small chevron from the project’s icon set, opening a floating list of options with a check beside the selected one. Build it on an accessible headless library (such as Base UI, Radix or React Aria) so the keyboard and screen readers work. Do not build the behaviour from scratch.
- Place a dropdown’s chevron inside the trigger, at its right edge, centred vertically. Inset it from the right edge by the same amount as the text is inset from the left. Lay it out with flexbox as part of the button (value on the left, chevron pushed right), not as a background image or an absolutely positioned guess. Keep space for it so long values never run under it. Check it at every size the trigger can take.
- Do not ship a default sidebar menu. Use a plain text list. Mark the current page with darker text and a light background.
- Do not use pill-shaped buttons. Use a small corner radius.
- Do not put more than one primary button on a screen. Make one action primary. Make the others plain.
- Do not make many button styles. Use two: primary and plain.

### Shape
- Do not give nested corners the same radius as their container. Set the inner radius to the outer radius minus the padding between them.

### Motion
- Do not fade in everything, and do not default to ease-in-out. Move things only when the movement means something. Show press feedback within 100ms.

## Do's

### Layout and spacing
- Use an 8px grid. Every space, size and position is a multiple of 8. Use 4px only for small gaps inside a component, such as between an icon and its label.
- Use this spacing scale: 4, 8, 16, 24, 32, 48, 64. Do not use other values.
- Put more space between groups than inside them, so the grouping is clear without lines or boxes.
- Keep padding equal on all sides of a card or panel.
- Align everything to a few shared left edges. Labels, fields, headings and buttons in one column start at the same x position. Check it by eye at the end.
- Use the same page margins and the same content left edge on every screen of the app. Do not centre one screen and left-align the next.
- Give controls that sit in a row the same height: inputs, dropdowns and buttons. Use 32px or 40px.
- Keep text lines between 45 and 75 characters long.
- In lists and tables, give icons, avatars, times and trailing actions fixed-width slots so they line up from row to row. Right-align numbers and times.
- Sort lists in the order people expect, usually newest first, unless the user says otherwise.
- Fit a toolbar or filter bar on one line at desktop width. If it does not fit, move the less-used filters into one “Filters” menu. Do not let it wrap.
- Fit a row of actions (buttons and dropdowns) on one line at desktop width. If it does not fit, make the panel wider or move the less-used actions into one “More” menu.
- Give every dropdown a visible label that says what it changes. Its current value alone, such as “Unassigned” or “Urgent”, is not a label.
- Put the header and the content in the same container, so they share the same left and right edges. Do not push a narrow column to one side and leave the rest of the screen empty.
- Line up the visible icon or checkbox with the content edge, not its tap area. Let the tap area reach past the edge (for example with a negative margin).
- Hide behind “advanced” only settings that most people really will not change. Show everything the user named as a main setting.

### Hierarchy
- Show hierarchy without bold or colour, using in this order: position, space, size and text shade.
- Use a type scale with clear steps: 12, 14, 16, 20 and 24px. Use three or four sizes per screen. Give each screen one title.
- Use three text greys: one for primary text (near black), one for secondary text and one for the quietest text. The quietest grey must still meet WCAG AA contrast (no lighter than #767676 on white).
- In each row of a list, make the most important item the darkest and put it first.

### Responsive
- Design for three widths and check all three: phone (375px), tablet (768px) and desktop (1280px). Nothing may scroll sideways at 320px.
- Use fluid widths (percentages, fr units, minmax) with a maximum width. Do not set fixed pixel widths on layout areas.
- On a phone, turn a list beside a detail panel into two steps: the list, then the detail as its own screen with a back button.
- Below tablet width, move the sidebar into a menu opened from a top bar.
- On a phone, stack table rows into short blocks, or let the table scroll inside its own box. Do not let the page scroll sideways.
- Make touch targets at least 44px. Use 16px text in inputs on phones, so iOS does not zoom in.
- Do not remove features on small screens. Reflow them.

### States
- Design the empty, loading, error and success states for every list, form and chart. Say what happened and what to do next.
- Make every control reachable with the keyboard, with a visible focus ring.
- Keep the layout still when data loads or changes. Reserve space for content that is still loading.
- Keep every part of the screen in step. When filters or search hide the item open in a detail panel, close the panel or show the empty state there too.

### Principles
- Remove anything you cannot defend. AI adds things. Good interfaces come from taking them away.
- Keep software quiet. It should not demand attention.

## Before you finish

Do every step. Fix what fails before you say you are done.

1. Run the design checker on every screen, at 1280px wide and again at 375px wide. Get it from https://raw.githubusercontent.com/lawrencebrown/larrys-agent-tools/main/tools/design-check/design-check.js and run it in the page (the browser console, your browser tool, or Playwright’s `page.evaluate`). First set `window.DESIGN_CHECK_OPTIONS` to match your `DESIGN.md`, for example `{ sizes: [12, 14, 16, 20, 24], colour: false, chips: false }`. Fix every problem it lists, or tell the user why one should stay.
2. Look at every screen at 375px, 768px and 1280px. On a phone the sidebar is a menu and a list with a detail panel becomes two steps. Nothing is squeezed or scrolls sideways.
3. Check that every list is in the expected order, usually newest first.
4. Click every button and link. Each one does something. Open an item, then filter or search until nothing matches, and check that no part of the screen still shows the old item.
5. Check that the items the user wanted to stand out (question 4) do stand out.
6. Check that `DESIGN.md` exists and matches what you built.
7. Tell the user what you checked, and list any default you chose without asking.
