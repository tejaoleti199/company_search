# Company search

A static search page over 600 made-up companies.

- `index.html`: page, styles and interface code
- `search.js`: search and ranking logic
- `companies.csv`: the data

Run locally with `python3 -m http.server`, then open http://localhost:8000.

Limits: every keystroke scans all rows, which suits 600 companies but not the full register. That would need a server-side search index.
