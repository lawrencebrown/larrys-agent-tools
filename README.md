# larrys-agent-tools

A baseline set of prompts, skills, and tools for working with coding agents.

## What is in this repo

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | The main agent prompt. It sets up task tracking with [Beads](https://github.com/steveyegge/beads) and describes a Linear-style board viewer. |
| `CLAUDE.md` | Points Claude Code to `AGENTS.md`. |
| `prompts/` | Reusable prompts. |
| `skills/` | One folder for each skill. Each folder has a `SKILL.md` file. |
| `skills/design-rules/` | Rules for all interface work, so a first version has good bones and no AI design slop. |
| `skills/design-panel/` | Adds a review panel to the running product and acts on the notes it hands back. |
| `skills/learn-from-corrections/` | Turns the corrections you give agents into lasting rules, in the one place the next agent will read them. |
| `tools/` | Scripts and small tools. |
| `tools/design-check/` | Checks a page in the browser against the design rules. |
| `tools/design-panel/` | A review panel for the running product. Click what is wrong, write a note, and hand all notes to any agent in one prompt. |
| `tools/find-corrections/` | Lists messages in your Claude Code and Codex chats where you corrected an agent. |

## How to use it

1. Click **Use this template** on GitHub to start a new project from this baseline. You can also fork the repo or copy single files.
2. Install Beads. Follow the steps in the Beads README.
3. Run `bd init` in your new project.
4. Start your agent. It reads `AGENTS.md` and tracks all work in Beads.
5. To get a web board, ask the agent to build the board viewer from `AGENTS.md`.

## Add your own parts

- Put each new prompt in `prompts/` as one Markdown file.
- Put each new skill in `skills/<skill-name>/SKILL.md`.
- Put each new script or tool in `tools/`.

## Licence

MIT. See `LICENSE`.
