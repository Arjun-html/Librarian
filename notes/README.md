# Book notes

One Markdown file per book write-up, named after the book's page:
`books/meditations.html` → `notes/meditations.md`.

When a file exists here, the generator uses it instead of the book's
`my_notes` in `library.db`, on the book page, in the front-page lead blurb
and in `library.md`. Books without a file keep using the DB, so the GUI still
works for those.

Optional frontmatter is ignored apart from being stripped, so this is fine:

```markdown
---
title: Meditations
---

The notes, in ordinary Markdown.
```

To put a new file live without `library.db` (for example from a cloud
session): `python scripts/publish_note.py meditations`. On the PC, a normal
`python librarian.py generate` picks it up.
