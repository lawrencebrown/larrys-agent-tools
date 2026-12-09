---
name: learn-from-corrections
description: Turn the user's corrections into lasting rules. Use when the user asks you to learn from a session, save what they corrected, or tidy up rules and memories, and offer it at the end of a session in which they corrected you twice or more.
---

# Learn from corrections

Each time the user corrects an agent, the lesson should reach the next agent too. Collect the corrections, find the cause of each, and turn each one into a short rule with its reason, in the one place where the next agent will read it. The user approves every rule before you write it.

## Steps

### 1. Collect the corrections

Read the session the user names. If they name none, read this one. If they ask for more (a project, “this week”, “all my chats”), run the finder on their past Claude Code and Codex chats:

```
python3 tools/find-corrections/find-corrections.py --project <folder name> --since <YYYY-MM-DD>
```

The script is in this repository, and at https://raw.githubusercontent.com/lawrencebrown/larrys-agent-tools/main/tools/find-corrections/find-corrections.py. It reads only. Open the log it names to see what the agent did just before each message.

A correction is a message where the user:
- changed or rejected your output (“the colour is wrong, it should match the other buttons”);
- said you misread the request (“I said to clone it, not redesign it”);
- repeated an instruction you did not follow (“you keep using Aside even when I’ve told you not to”);
- asked why you did something they did not want (“why did you suggest this?”);
- set a standing preference (“from now on, local only until I say”).

A bug report about the product is not a correction of the agent (“the voice screen hides instantly”). Leave it out, unless the agent said the feature worked before the user tested it. That is a correction about reporting.

The step is done when every correction in the sources is on your list, each with the user’s exact words, what the agent did before it, and the source (session and date).

### 2. Find the cause

For each correction, ask why the agent did it. Pick one cause:
- **No rule.** Nothing told the agent.
- **Rule ignored.** A rule exists, but it is weak, buried, in a file the agent did not read, or in conflict with another rule. Do not write the rule again more strongly. Fix the cause: move it, sharpen the wording, remove the conflict, or remove the tool or skill that pulls the agent the wrong way. (The user removed the Aside skill because the agent kept using it after being told not to.)
- **Misread request.** The rule is “repeat the request back before you start” only if this happens often. Otherwise it is a one-off.
- **One-off.** Specific to this task. Save nothing.

If you cannot tell the reason the user wanted something, ask (see step 4). Do not invent one.

### 3. Choose where each rule goes

Put each rule in the one place the next agent doing similar work will read. Keep one copy of each rule.

| The rule applies to | Put it in |
| --- | --- |
| Interface work in any project | `skills/design-rules/SKILL.md` in larrys-agent-tools |
| How to work with the user in any project (reporting, approvals, owner actions, git) | `AGENTS.md` in larrys-agent-tools |
| One kind of task in any project | A new or existing skill in larrys-agent-tools |
| This project only | The project’s `AGENTS.md`, or its corrections log if it has one (such as `docs/build/DIRECTION.md`) |
| Something a script can check (a banned style, a file location, a missing step) | A check, such as `tools/design-check/design-check.js`, a linter rule or a hook. Add a rule in words only if no check can do it. |

Look in the agents’ memories for copies of the same rule in other projects: `~/.claude/projects/*/memory/` and `~/.codex/memories/`. When two or more projects hold the same rule, it belongs in larrys-agent-tools. Propose to move it there and to delete the project copies. Examples: “no emojis”, “no side borders” and “no pill chips” were each learned again in separate projects.

### 4. Ask once, then write

Send the user one message. For each proposed rule, show:
- the rule, in one sentence;
- the reason, in one sentence;
- where it goes;
- the user’s words it comes from.

Give a suggested answer for any open question, as a choice the user can pick. Then wait. Write only the rules the user approves. If nobody can answer (you are running unattended), write nothing and save the proposals to a file for the user.

### 5. Report

Tell the user what you wrote, where, and what you removed. Commit only if the user asks.

## How to write a rule

- Start with what to do, in plain words. Add the ban only when the agent needs it. (“Use a small corner radius. Do not use pill-shaped buttons.”)
- Give the reason, so the agent can apply it to cases the rule does not name. Use the format of the target file: a line under the rule, or **Reason.** / **Change.** / **Done when.** in a corrections log.
- Use the user’s words for their own concepts (“owner actions”, “gate”, “strong wireframe”).
- Write in Simplified Technical English: short sentences, one instruction per sentence, active voice.
- Keep it general enough for the next task, but specific enough to check. “Make it look native” is too vague. “Menu items do not flash white when clicked; match the macOS menu highlight” can be checked.
- Before you add a rule, read the section it goes into. If a rule there already covers it, sharpen that rule. Do not add a second one.

## Keep the rules lean

More rules are not better. Each line in an always-loaded file costs attention in every session.
- When you add rules to a section, read the whole section again. Remove rules that are now covered twice, out of date, or that no longer change what the agent does.
- When a section has grown from many small fixes, propose a rewrite of the section rather than another addition.
- Do not add general instructions such as “double-check your work” or “be careful”. Newer models already check their work, and these lines add cost without a gain. Write the specific check that would have caught this mistake.
