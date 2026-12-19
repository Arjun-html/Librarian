# The Arjun Dispatch

My reading journal, laid out like a broadsheet: what I'm reading on the front
page, every book on the shelf, essays, notes from gallery visits, and marginalia.

**Live:** https://arjun-html.github.io/Librarian/

## How it works

The site is static HTML served by GitHub Pages, but the pages are **generated**:

- Book data (titles, notes, statuses, front-page stories) lives in `library.db`,
  a local SQLite file that is *not* committed.
- Essays and marginalia are Markdown files in `essays/src/` and `marginalia/src/`.
- `librarian.py` turns those into `index.html`, `library.html`, `books/`,
  `essays/`, `galleries/`, `marginalia/` and `library.md`.
- Look and behaviour live in hand-edited files: `styles.css`, the scripts
  (`nav.js`, `dateline.js`, `library-filter.js`, `page-transition.js`) and the
  page skeletons in `templates/`.

Never hand-edit a generated page; change the DB, the Markdown or the template
and regenerate.

## Everyday use

```bash
python librarian.py add            # add a book
python librarian.py update <id>    # edit one
python librarian.py hero <id>      # put a book in the front-page story
python librarian.py generate       # rebuild the site
```

There is also a small desktop GUI: `python librarian_gui.py`.

Requirements: Python 3.10+, `markdown` and `pyyaml` (`pip install markdown pyyaml`).

## More detail

- `CLAUDE.md` — how the generator and the design system fit together.
- `docs/SPEC.md` — the current full specification.
- `docs/archive/` — older specs and plans, kept for history.
