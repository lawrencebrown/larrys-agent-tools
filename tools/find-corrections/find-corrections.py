#!/usr/bin/env python3
"""find-corrections: list messages where the user corrected an agent.

Reads Claude Code logs (~/.claude/projects) and Codex logs (~/.codex/sessions,
~/.codex/archived_sessions) on this Mac. Older Codex logs are compressed
(.jsonl.zst); reading them needs the zstd command (brew install zstd). It only
reads; it changes nothing and sends nothing anywhere.

  python3 find-corrections.py                      # last 30 days, all projects
  python3 find-corrections.py --project echo       # folder name contains "echo"
  python3 find-corrections.py --since 2026-11-01 --all

By default it prints only messages with strong correction phrases
("you keep", "I said", "why did you", "instead of"...). --all also prints weaker
matches ("no", "don't", "actually"...), which include many false hits.
"""
import argparse, datetime, glob, json, os, re, shutil, subprocess


def lines(f):
    """Yield the lines of a log. Codex compresses older logs as .jsonl.zst."""
    if f.endswith('.zst'):
        if not shutil.which('zstd'):
            return
        p = subprocess.Popen(['zstd', '-dcq', f], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, errors='ignore')
        yield from p.stdout
        p.wait()
    else:
        yield from open(f, errors='ignore')

STRONG = re.compile(r"you keep|i told you|i said|i asked|why did you|why are you|not what i|that'?s not|you didn'?t|should have|shouldn'?t have|instead of|keeps? (using|doing|adding|asking)|every time|again\b|from now on|going forward|in future|stop (doing|using|adding|asking)|please don'?t|not (apple )?native|too much|too many", re.I)
WEAK = re.compile(r"\b(no[,.!]|nope|don'?t|do not|wrong|actually|rather than|never|always|confus|undo|revert|remember)\b", re.I)
SKIP = ('<', '# AGENTS.md', '# Files mentioned', 'Caveat:', '[Request interrupted', '{')


def user_texts(home):
    for f in glob.glob(f'{home}/.claude/projects/*/*.jsonl'):
        for line in open(f, errors='ignore'):
            if '"type":"user"' not in line:
                continue
            try:
                d = json.loads(line)
            except ValueError:
                continue
            if d.get('isMeta') or d.get('isSidechain'):
                continue
            c = d.get('message', {}).get('content')
            if isinstance(c, list):
                c = ' '.join(x.get('text', '') for x in c if isinstance(x, dict) and x.get('type') == 'text')
            if isinstance(c, str):
                yield 'claude', d.get('timestamp', ''), d.get('cwd') or '', f, c
    for f in glob.glob(f'{home}/.codex/sessions/**/*.jsonl*', recursive=True) + glob.glob(f'{home}/.codex/archived_sessions/**/*.jsonl*', recursive=True):
        cwd = ''
        for line in lines(f):
            if '"session_meta"' in line[:200]:
                try:
                    cwd = json.loads(line)['payload'].get('cwd', '')
                except (ValueError, KeyError):
                    pass
                continue
            if '"role":"user"' not in line[:400]:
                continue
            try:
                d = json.loads(line)
            except ValueError:
                continue
            p = d.get('payload', {})
            if p.get('type') == 'message' and p.get('role') == 'user':
                for x in p.get('content', []):
                    if isinstance(x, dict) and x.get('text'):
                        yield 'codex', d.get('timestamp', ''), cwd, f, x['text']


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--since', default=(datetime.date.today() - datetime.timedelta(days=30)).isoformat(), help='YYYY-MM-DD (default: 30 days ago)')
    a.add_argument('--project', default='', help='only folders whose path contains this text')
    a.add_argument('--all', action='store_true', help='include weak matches')
    a.add_argument('--max-length', type=int, default=700, help='skip longer messages (pastes, briefs)')
    o = a.parse_args()
    home = os.path.expanduser('~')
    seen, rows = set(), []
    for tool, when, cwd, f, text in user_texts(home):
        t = ' '.join(text.split())
        if when[:10] < o.since or o.project.lower() not in cwd.lower():
            continue
        if not t or t.startswith(SKIP) or len(t) > o.max_length or len(t) < 12 or 'pasted_content' in t:
            continue
        if not (STRONG.search(t) or (o.all and WEAK.search(t))):
            continue
        if t in seen:
            continue
        seen.add(t)
        rows.append((when[:16].replace('T', ' '), tool, os.path.basename(cwd.rstrip('/')) or '?', t, f))
    for r in sorted(rows, reverse=True):
        print(f'{r[0]} | {r[1]} | {r[2]} | {r[3]}\n    log: {r[4]}')
    print(f'\n{len(rows)} messages')


if __name__ == '__main__':
    main()
