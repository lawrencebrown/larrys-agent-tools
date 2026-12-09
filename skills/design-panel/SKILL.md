---
name: design-panel
description: Add the design panel to a project so the user can review the running product and hand notes back to any agent, and act on those notes. Use when the user asks for the design panel, review mode or a hand-back, pastes a prompt that names a file in .design/handoff/, or wants to review a prototype's look, copy or flows in the browser.
---

# Design panel

The design panel is a small overlay for the running product. The user clicks an element or the page, writes a note, and sends all notes at once. The panel writes them to a hand-back file in the project and copies a one-line prompt for the user to paste into any agent. You fix the items and mark each one in the file, and the panel shows the user the status.

The panel and its server are in `tools/design-panel/` in larrys-agent-tools. Get them from the repository, or from https://raw.githubusercontent.com/lawrencebrown/larrys-agent-tools/main/tools/design-panel/panel.js and `.../server.js`.

## Add the panel to a project

1. Start the server from the project root. It needs Node and nothing else. It listens on localhost only and writes only to `.design/handoff/`.
   ```
   node <path>/tools/design-panel/server.js --dir .
   ```
   Run it in the background, beside the project's dev server.
2. Load the panel in development only, as early in `<head>` as you can, so it records console errors and steps from the start:
   ```html
   <script src="http://localhost:4747/panel.js"></script>
   ```
   Add it the way the stack keeps development code out of production builds (for example, only when `import.meta.env.DEV` is true). Do not ship it. If the user would rather not change the code, give them the bookmarklet from http://localhost:4747.
3. If the app has state that a screen alone does not show (signed in or out, which account, items in a basket), describe it for the panel:
   ```html
   <script>window.DESIGN_PANEL_OPTIONS = { state: () => `signed in as ${user.role}` };</script>
   ```
4. Tell the user: open the panel with Alt+R, click "Pick element", click what is wrong, type the note, press Enter. When done, click "Send to agent" and paste the prompt into the chat.

The step is done when the panel opens on the user's page and a test note reaches `.design/handoff/`.

## Act on a hand-back

The user pastes a line like “Read .design/handoff/2026-12-09-1940.md and fix the 6 items in it.”

1. Read the whole file before you change anything. Notes on different pages are often one problem. (The email asked twice and the wrong step count are both “this step should not exist”.)
2. Find each element. Use the source file when the item gives one. If not, search the code for the HTML or text in the item, and use the selector and page to confirm.
3. Fix the cause, not only the element named. A note on one button label (“pick one label for every step”) means every step.
4. After each item, change only its Status line:
   - `fixed: <what you changed, and any choice you made that the note did not>`
   - `fixed, not checked: <what you changed>` when you could not see it in a browser
   - `not fixed: <why>`
   - `question: <what you need to know>`
   Do not edit anything else in the file. The panel reads these lines to show the user what happened.
5. Check each fix in the browser at the width in the item, and follow its “Steps” to reach the screen. If you cannot open a browser, write `fixed, not checked`.
6. Tell the user how many items you fixed and list the questions. They see the status in the panel too.

If an item needs a choice the note does not make (a new label, a size, where a link should go), pick the plain default and name it in the Status line, so the user can change it. Ask with `question:` only when no default is safe.

## Limits of this version

- The hand-back has no screenshots. Open the page at the width given to see what the user saw.
- Source files come from React, Vue and Svelte dev builds, or from `data-source` attributes. Plain HTML gives only the selector and HTML. In React 19 the line numbers are of the dev server's transformed file, so they can be a few lines out. For an element from a shared component, “used in” names the screens that use it: the fix usually goes there.
- Notes stay in the browser until they are sent. They are per site, so notes from two apps on different ports do not mix.
