# design-panel

Review the running product and hand notes back to any agent. Click an element, write what should change, and send all notes at once. The panel writes them to a file in the project and copies a one-line prompt to paste into Claude Code, Codex, Cursor or any agent that can read files. The agent marks each item in the file, and the panel shows you what it did.

The agent side is in `skills/design-panel/SKILL.md`.

## Start it

From the project you want to review:

```
node /path/to/larrys-agent-tools/tools/design-panel/server.js --dir .
```

Then load the panel in development, as early in `<head>` as you can:

```html
<script src="http://localhost:4747/panel.js"></script>
```

To review a page without changing its code, open http://localhost:4747 and drag the bookmarklet to your bookmarks bar.

Options: `--port` (default 4747) and `--allow-origin <origin>` for a page that is not on localhost, 127.0.0.1, `*.localhost` or `*.test`.

## Use it

- **Alt+R** opens and closes the panel.
- **Pick element**, then click anything on the page. Type the note and press Enter. **Esc** stops picking.
- **Note on page** adds a note about the whole screen, such as a blank page or a missing step.
- Say what it should be, not only what is wrong (“lead with the subject”, not “hierarchy is off”). Where you give no target, the agent picks a plain default and names it in the item's status.
- **Send to agent** writes `.design/handoff/<date>-<time>.md` and copies a prompt such as “Read .design/handoff/2026-12-09-1940.md and fix the 6 items in it.” If the browser blocks the clipboard, the panel shows the prompt to copy.
- **Last hand-back** in the panel shows each item's status as the agent marks it.
- The arrows button moves the panel to the other side of the screen.

## What each note records

The page, the screen width, the element (role, label, selector, size, key styles and HTML), the source file and component where the framework exposes them (React, Vue and Svelte dev builds, or `data-source` attributes; for shared components it also names the files that use them), the steps the user took since opening the app, and console errors from the last two minutes. Notes on the same element are merged into one item.

## Safety

The server listens on 127.0.0.1 only. It accepts notes only from local pages, and writes only to `.design/handoff/` with file names it makes itself. Load `panel.js` in development only.

## Test it

The `demo/` folder holds a short sign-up flow with eight planted problems, listed in `demo/PROBLEMS.md`. To test the whole loop:

1. Copy `demo/index.html` into an empty folder and serve it: `python3 -m http.server 5180`.
2. Start the panel server with `--dir` pointing at that folder.
3. Open http://localhost:5180, go through the flow, and add notes on what is wrong.
4. Send to agent, and paste the prompt into a new agent session in that folder.
5. Reload the page. Check the fixes, and check that the panel shows each status.

Compare what you noted and what the agent fixed against `PROBLEMS.md`.

## Not in this version

Screenshots, voice notes, reopening an item from the panel, and the board of every screen, state and width.
