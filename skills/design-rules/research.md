# Research notes: design slop on X

Collected 9 December 2026. Not part of the skill. Use these notes to decide which rules to add to `SKILL.md`.

## Candidate rules not yet in the skill

Each line says which source raised it. "Covered" means your notes already have a rule for it.

### Colour and effects
- No purple, indigo or "blurple" colours. (Claire Vo, Deep, many others.) Covered by "greyscale until told".
- No glowing gradients, glowing orbs or glow effects. (Claire Vo, deva, Deep)
- No glass (frosted) cards. (deva, Deep)
- No dark theme by default. Deep moved to light after the first pass. (Deep, sarmad)
- No "newspaper" colour schemes. (sarmad)

### Type
- No italic serif to highlight words in a heading, and no Instrument Serif. (Claire Vo, Tyler Nishida, Nick Smith) Covered by "no serif".
- No monospace fonts in random places, and no capitalised monospace labels. (sarmad, David Parks) Covered.
- No very large display type. (sarmad)
- Do not default to Inter. (Deep, GenAI)
- Use a fixed type scale. Write the sizes down, and use no sizes outside it. No fractional sizes such as 12.5px. (Deep)
- Use two font weights at most. (Deep) Close to your "no bold" rule.

### Layout
- No left border accent stripe on cards or quotes. (Claire Vo and several replies. One reply calls it "the em dash of design".)
- No blocky bento grids. (Claire Vo)
- No cards inside cards. (GenAI)
- No rows of three or six identical cards. (deva, Deep)
- No split layouts by default. (sarmad)
- No centred everything. (noslopUI)
- No scroll area nested inside another scroll area. (Joe Wilson)
- Use one spacing grid, for example 8px. Keep padding equal on all sides of a card. (Deep)
- Use one corner radius. (Deep) Relates to your border radius TODO.

### Components
- No pill buttons. (GenAI)
- One primary button per screen. (Deep)
- Few button styles. Six styles is a sign of generated UI. (Deep)
- Do not ship the default shadcn theme. Change it first. (Deep)
- Icons from one set only. Some icon packs are a sign of slop on their own. (Deep, Claire Vo) Close to your icon rules.
- No sparkle icons. No emoji used as icons. (Deep, deva)

### Content and copy
- Do not pack screens with text or extra detail. (sarmad, Edo: "LLMs love to pack UI with tons of stuff")
- No marketing filler such as "Supercharge your workflow", "The future of X" or "Powered by AI". If a sentence could sit on any other product, cut it. (Deep, Sam Vllaco) Close to your "no microcopy" rule.
- No made-up testimonials. (deva)
- No badges, banners or feature tours that ask for attention. (almonk)

### Motion
- No fade-in on everything. Move things only when the movement means something. (Deep)
- Do not default to ease-in-out. (Deep)
- Press feedback within 100ms. Work with reduced motion. (Deep)

### States (more of a "do" than a "don't")
- Design the empty, loading, error and success states for every list, form and chart. (Deep)
- Every control must be reachable with Tab and show focus. (Deep)
- No layout jumps when data changes. (Deep)

### Principles
- Remove anything you cannot defend. AI adds things; good UI comes from taking them away. (Deep)
- Make the decisions once and write them down, so the next prompt does not undo them. (Deep)
- Quality software is quiet and does not demand attention. (almonk)

## A warning from the threads

Each anti-slop skill creates its own new look. Claire Vo says she can now "spot an impeccable site in 2 seconds", and that the Impeccable skill fixed one problem and then put left borders everywhere. Banning one look tends to swap it for another, so pair every "don't" with a plain default.

## Existing anti-slop skills to compare against

These are named again and again. I have not read them yet.

- Anthropic Frontend Design: github.com/anthropics/skills
- Vercel Web Interface Guidelines: github.com/vercel-labs/web-interface-guidelines
- Emil Kowalski's design engineering skills: github.com/emilkowalski/skills
- Taste Skill: github.com/Leonxlnx/taste-skill
- Hallmark: github.com/Nutlope/hallmark
- Impeccable: impeccable.style
- ui-ux-pro-max-skill (very popular on GitHub)
- Uizze ("Anti UI Slop"), ThinkUI and noslopUI are commercial products.

## Sources

- Claire Vo, 4 May 2026: x.com/clairevo/status/2051373876870095186 (see the replies too)
- sarmad, 30 Oct 2026: x.com/smmd999a/status/2115974750807687314
- Deep, "Your agent works. Your UI still looks vibe-coded.", 28 Nov 2026: x.com/next_gendev/status/2126655388376580327
- almonk, "Quality Software", 21 Jul 2026: x.com/almonk/status/2079461952577802549
- deva, 10 Nov 2026: x.com/devaxsha/status/2120226380378239331
- GenAI, 4 Dec 2026 (search result, post not opened)
- noslopUI, 16 Oct 2026: x.com/noslopui/status/2111171543934136347
- Sam Vllaco, 8 Nov 2026: x.com/samvllaco/status/2119571057589784777 (links to a Medium article with 25 fixes; not read)
