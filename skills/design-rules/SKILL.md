---
name: design-rules
description: Rules for any user interface work. Use before you design, build, restyle or review a screen, page, component, prototype or front-end code, in any framework.
---

# Design rules

Follow these rules in all interface work. A rule changes only when the user says so for this task.

## Don'ts

### Copy
- Do not add microcopy (helper text, taglines, filler). Use only the text the user gave or the interface needs.
- Do not write marketing filler such as “Supercharge your workflow” or “Powered by AI”. Say the specific thing. If a sentence could sit on any other product, cut it.
- Do not pack screens with text and extra detail. Show the few facts the person needs. Put the rest one step away.
- Do not invent testimonials, quotes or results. Leave them out until real ones exist.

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
- Do not add chips or pills. Write the values as plain text.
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

### Shape
- Use one spacing scale, for example multiples of 8px. Keep padding equal on all sides of a card.

### States
- Design the empty, loading, error and success states for every list, form and chart. Say what happened and what to do next.
- Make every control reachable with the keyboard, with a visible focus ring.
- Keep the layout still when data loads or changes. Reserve space for content that is still loading.

### Principles
- Remove anything you cannot defend. AI adds things. Good interfaces come from taking them away.
- Keep software quiet. It should not demand attention.
