# Agent baseline

## Design rules
Before any interface work (designing, building, restyling or reviewing a screen, page or component), read `skills/design-rules/SKILL.md` and follow it.

## Learning from corrections
When the user asks you to learn from a session or to save what they corrected, or at the end of a session in which they corrected you twice or more, read `skills/learn-from-corrections/SKILL.md` and follow it.

## Design panel
When the user asks for the design panel or a review of the running product, or pastes a prompt that names a file in `.design/handoff/`, read `skills/design-panel/SKILL.md` and follow it.

## Task tracking with Beads
Use Beads (`bd`) to track all work. Do not use Markdown TODO lists or other trackers.

### Setup
- If `bd` is not installed, follow the install steps in the Beads README (github.com/steveyegge/beads).
- If the repo has no `.beads/` folder, run `bd init`.

### Rules
- Run `bd` commands with the `--json` flag. Then you can parse the output.
- Do not edit files in the `.beads/` folder by hand.
- If a `bd` command fails, run `bd --help` or `bd quickstart`. Then try again with the correct syntax.
- Work on one task at a time.

### Start of a session
1. Run `bd ready --json` to see tasks that have no open blockers.
2. Pick the task with the highest priority.
3. Run `bd show <id> --json` to read the task.
4. Run `bd update <id> --status in_progress` to claim the task.

### During work
- If you find new work, create a new issue. Do not do the new work now.
  - `bd create "Short title" -t <bug|feature|task|chore> -p <0-4> -d "Clear description"`
  - Link it to the current task: `bd dep add <new-id> <current-id> --type discovered-from`
- If one task must finish before another, add a dependency: `bd dep add <blocked-id> <blocker-id>`
- For a large goal, create an epic. Then create child tasks for each step.
- Write each description so that another agent can do the task without more context. Include the goal, the files involved, and the done criteria.

### End of a task
1. Run the tests and checks for your change.
2. Run `bd close <id> --reason "What you did"`.
3. Run `bd ready --json` and continue with the next task.

### End of a session
1. Create issues for all work that is not finished.
2. Update the status of every task you touched.
3. Run `bd sync` to save the issue data to git.
4. Write a short summary: what is done, what is blocked, and what is next.

### Priorities
- 0: Critical. Work on it now.
- 1: High.
- 2: Normal. This is the default.
- 3: Low.
- 4: Backlog.

## Board viewer (build once, when the user asks)
Build a read-only web app for the Beads issues in this repo. Make it feel like Linear: fast, compact and keyboard-first. Do not copy the Linear name, logo, icons or colours. Follow `skills/design-rules/SKILL.md`. Where this spec and the skill disagree, the skill wins. Create a Beads issue for this work before you start. Close it when the viewer works.

### Data
- Get data from `bd list --json` and `bd show <id> --json`. Do not read the `.beads/` files directly.
- Refresh the data every 10 seconds. Do not reset scroll position or selection when data refreshes.
- Use a small local server with plain HTML, CSS, and JavaScript. Do not add a build step.
- Bind the server to localhost only.

### Views
- **List view (default)**: Group issues by status. Each group has a header with a name and a count. Click a group header to collapse or expand it. Do not use a triangle arrow.
- **Board view**: One column for each status. Cards use the same data as the list view.
- A two-option segmented control at the top switches between the two views.
- Open each issue in a side panel. The panel shows the description, dependencies, and status history. Do not use a full page or a modal.

### Issue row and card
- Show these items in this order: priority icon, id, status icon, title, labels, type.
- Take every icon from one existing icon set, such as Lucide. Do not draw icons. Do not put icons in a box or border.
- Status icons: pick the closest icons in the set for open, in progress, blocked and closed, for example an empty circle, a dashed or half circle, a circle with a cross line, and a circle with a check.
- Priority icons: use the set's signal-strength icons for priorities 1 to 4, and a distinct alert icon for priority 0.
- Show the id in the same sans-serif as the rest, in a lighter grey.
- Show labels as plain text, separated by commas, in a lighter grey. Do not use pills.
- Show a link icon with a count when the issue has dependencies.

### Look
- Use a light theme by default. Add a dark theme and a toggle. Save the choice.
- Use greyscale only. Show focus, selection and active controls with darker greys and light grey backgrounds, not a colour.
- Use the system sans-serif font. Use regular weight only. Show hierarchy with size and shades of grey.
- Use a short type scale with 13px body text, tight line spacing, and compact rows (about 36px tall).
- Use thin, low-contrast borders. Do not use heavy shadows, gradients or glass effects.
- Work out nested corner radii as the outer radius minus the padding between them.
- Show a subtle highlight on row hover and a stronger highlight on the selected row.
- Use 100 to 150 ms transitions, only on hover, selection and the side panel. Do not fade in content.
- Do not let the layout shift when data loads or refreshes.

### Keyboard
- `j` and `k` move the selection down and up.
- `Enter` opens the side panel. `Esc` closes it.
- `/` moves focus to the search box.
- `Cmd+K` (or `Ctrl+K`) opens a command palette to search issues and switch views, themes, and filters.
- `?` shows a list of all shortcuts.

### Filters and display
- Add a filter bar at the top. It filters by status, priority, type, and label.
- Show each active filter as plain text, such as "Status is open", with an icon-only remove button. Do not use pills.
- Add a display menu to choose the grouping (status, priority, type) and the sort order. Use styled dropdowns, not native selects.
- Save the view, theme, filters, and display options in `localStorage`.

### Quality checks
- Show an empty state when no issues match. Show an error state when `bd` fails. Keep each to one short line.
- Make all controls reachable with the keyboard. Use visible focus rings.
- Make sure text contrast meets WCAG AA in both themes.
- Make the layout work at 1280px wide and at a narrow tablet width.
- Add a `README` section that explains how to start the viewer.
