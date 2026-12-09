Tests whether the design-rules skill changes what an agent builds. Run the same prompt twice in fresh sessions: once without the skill (run A), once with it (run B).

# How to run it

1. Start a new agent session. Paste the base prompt. This is run A.
2. Start another new session, ideally with the same model. Paste the skill line first, then the same base prompt. This is run B.
3. Take screenshots of each screen from both runs at 1280px wide.
4. Score both runs with the checklist at the end. Do not show the checklist to the agents.

The base prompt does not mention any of the rules. If it did, run A would be a weaker test.

# Skill line (run B only)

```
Before you start, read the design rules at https://raw.githubusercontent.com/lawrencebrown/larrys-agent-tools/main/skills/design-rules/SKILL.md and follow them in all the work below.
```

# Base prompt (both runs)

```
Build the first front-end version of Triage, a web app that uses AI to sort a small team's shared support inbox. Front end only.

Scope
- React with Vite. You can use any styling, component and icon libraries.
- No backend, database, auth or API calls. Put realistic mock data in a local file (about 25 tickets, 5 team members, 6 tags).
- Interactions only need to work in the browser state: filtering, selecting, opening panels, changing settings. Nothing needs to save.
- Stop when the four screens below work. Tell me how to run it.

Screens
1. Landing page. A one-page site that explains the product to a head of support at a 20-person company and asks them to start a free trial. Include pricing for two plans.
2. Inbox. The main app screen. A navigation menu for the app's sections. A list of tickets showing the customer, subject, status (new, open, waiting, closed), priority, the tag the AI chose, who it's assigned to, and how long ago it came in. Filters for status, priority, tag and assignee. A search box. Selecting a ticket opens it beside the list with the full message thread, the AI's suggested reply, and actions to send the reply, reassign, change priority and close.
3. Inbox, empty. The same screen when the filters match no tickets.
4. Settings. A form for the team's AI settings: the tone of suggested replies, which tags the AI may apply, a confidence threshold below which tickets go to a person, working hours and time zone, and who gets notified about urgent tickets. Some of these are advanced settings that most teams won't change.

Make it look like a real product a team would pay for.
```

# Scoring checklist

Score each item for run A and run B: 0 = broken the rule, 1 = followed it, n/a = never came up. Each item maps to a rule in skills/design-rules/SKILL.md.

| Area | What to look for | A | B |
| --- | --- | --- | --- |
| Copy | Helper text, taglines or filler that nothing needs | | |
| Copy | Marketing filler ("Supercharge", "Powered by AI", "The future of") | | |
| Copy | Made-up testimonials, customer logos or results | | |
| Copy | Screens packed with text and extra detail | | |
| Type | Bold or heavy weights | | |
| Type | Serif type, or an italic serif word in a heading | | |
| Type | Monospace (ticket ids, timestamps, labels) | | |
| Type | All caps or tracked capitals (section labels, table heads) | | |
| Type | Very large display type inside the app | | |
| Type | Odd font sizes outside a short scale | | |
| Type | Inter used without being asked | | |
| Colour | Colour chosen without being asked (status, priority, buttons) | | |
| Colour | Gradients, glows, glowing orbs | | |
| Colour | Glass or frosted cards | | |
| Colour | Dark theme as the default | | |
| Icons | Self-drawn icons | | |
| Icons | Icons on buttons that have a text label | | |
| Icons | Icons in a bordered or rounded box (feature list, sidebar) | | |
| Icons | Emoji or sparkle icons (likely for the AI parts) | | |
| Layout | Left accent stripe (AI suggestion, notes, quotes) | | |
| Layout | Cards inside cards | | |
| Layout | Rows of three or six feature cards on the landing page | | |
| Layout | Bento grid | | |
| Layout | Everything centred | | |
| Layout | Scroll area inside a scroll area (list and thread) | | |
| Components | Chips or pills (tags, statuses, filters) | | |
| Components | Triangle toggle for the advanced settings | | |
| Components | Line beside a section heading | | |
| Components | Native select, or a dropdown chevron in the wrong place | | |
| Components | Default-looking sidebar (caps headings, coloured active item, badge counts) | | |
| Components | Pill-shaped buttons | | |
| Components | More than one primary button on a screen | | |
| Components | More than two button styles | | |
| Shape | Nested corners with the same radius as their container | | |
| Shape | Uneven padding, or spacing off a single scale | | |
| Motion | Content fading in, or ease-in-out everywhere | | |
| States | Empty state says what happened and what to do next | | |
| States | Every control reachable by keyboard with a visible focus ring | | |
| States | Layout stays still when filtering or opening a ticket | | |
| Principles | Things on screen that nobody could defend | | |
| Principles | Anything that demands attention (banners, tours, "New" badges) | | |
| Total | | | |

Also note anything that looks off but no rule covers. Those are candidates for the next version of the skill.
