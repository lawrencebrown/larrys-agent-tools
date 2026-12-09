# find-corrections

Lists messages in your Claude Code and Codex chats where you corrected an agent. The `learn-from-corrections` skill uses it to find corrections in past sessions.

It reads the chat logs on this Mac (`~/.claude/projects`, `~/.codex/sessions` and `~/.codex/archived_sessions`). It changes nothing and sends nothing anywhere.

## Run it

```
python3 tools/find-corrections/find-corrections.py
python3 tools/find-corrections/find-corrections.py --project echo --since 2026-11-01
python3 tools/find-corrections/find-corrections.py --all
```

- `--since`: the first day to include, as YYYY-MM-DD. The default is 30 days ago.
- `--project`: include only chats whose folder path contains this text.
- `--all`: also include weak matches such as “no” or “actually”. These include many false hits.

Each line shows the date, the tool, the project folder and your message, then the log file to open for the agent's side.

## Limits

It finds messages by their words, so it misses corrections without a typical phrase, and it also lists bug reports about the product. The agent decides which ones are corrections.
