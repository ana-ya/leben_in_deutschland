# Feedback

A coloured panel with an icon, a title and a body that says what just happened.

**Boundary:** server-safe. **Consumer provides:** `tone`, `title`, children and an optional `action`, in the app language. Quoted exam content inside keeps `lang="de"`. Optional `lang`/`dir` apply when the whole panel is in another language.

| Tone | Icon | Use |
| --- | --- | --- |
| `success` | check | correct, passed |
| `danger` | x | wrong (always give the right answer) |
| `info` | i | explanations, tips |
| `warning` | ! | time, unanswered questions |

Announced politely (`role="status"`). Set `live={false}` for panels present from the start.
