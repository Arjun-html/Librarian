#!/usr/bin/env python3
"""Put notes/<slug>.md live without library.db.

The full `python librarian.py generate` needs library.db, which only exists on
Arjun's PC. This script updates just the pages a book's notes appear on, using
the generator's own rendering, so the result is identical to what the next
`generate` writes:

  - books/<slug>.html    the "My Notes" block
  - index.html           the lead story's blurb, if this book is the lead

Usage (from the repo root):  python scripts/publish_note.py meditations [dune ...]
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import librarian as L  # noqa: E402


def notes_block(text):
    return (
        '<div class="detail-notes">\n'
        '                    <span class="detail-notes-label">My Notes</span>\n'
        f'                    <div class="detail-notes-text">{L._notes_to_html(text)}</div>\n'
        '                </div>'
    )


def publish(slug):
    text = L._note_file_text(slug)
    if not text:
        sys.exit(f'notes/{slug}.md is missing or empty')
    page = ROOT / 'books' / f'{slug}.html'
    if not page.exists():
        sys.exit(f'books/{slug}.html not found: check the slug against the library page URLs')

    t = page.read_text(encoding='utf-8')
    new_block = notes_block(text)
    # Existing notes block, or the empty placeholder.
    pat = re.compile(
        r'<div class="detail-notes">\n\s*<span class="detail-notes-label">My Notes</span>\n'
        r'\s*<div class="detail-notes-text">.*?</div>\n\s*</div>'
        r'|<div class="detail-notes"><p class="detail-notes-empty">No notes recorded yet\.</p></div>',
        re.S)
    t2, n = pat.subn(lambda m: new_block, t, count=1)
    if n != 1:
        sys.exit(f'could not find the notes block in books/{slug}.html')
    page.write_text(t2, encoding='utf-8')
    print(f'updated books/{slug}.html')

    # Front-page lead blurb (same 460-char excerpt the generator uses).
    title = html.unescape(re.search(r'<h1 class="detail-title">(.*?)</h1>', t2).group(1))
    index = ROOT / 'index.html'
    ix = index.read_text(encoding='utf-8')
    marker = f'<!-- LEAD STORY: {L.e(title)} -->'
    if marker in ix:
        excerpt = L._book_excerpt({'my_notes': text})
        start = ix.index(marker)
        end = ix.index('</div>\n\n', start) if '</div>\n\n' in ix[start:] else len(ix)
        block = ix[start:end]
        body = f'\n                    <p class="story-body">{L.e(excerpt)}</p>'
        if '<p class="story-body">' in block:
            block2 = re.sub(r'\n\s*<p class="story-body">.*?</p>', lambda m: body, block, count=1, flags=re.S)
        else:
            block2 = re.sub(r'(<div class="story-byline">.*?</div>)', lambda m: m.group(1) + body, block, count=1, flags=re.S)
        if block2 != block:
            index.write_text(ix[:start] + block2 + ix[end:], encoding='utf-8')
            print('updated the front-page lead blurb')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for s in sys.argv[1:]:
        publish(s[:-3] if s.endswith('.md') else s)
