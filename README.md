# Company Search — FileSure Take-home

## Live project

**[View the live company search](https://tejaoleti199.github.io/company_search/)**

## Project author

- **Name:** Teja Oleti
- **GitHub:** [@tejaoleti199](https://github.com/tejaoleti199)
- **Repository:** [tejaoleti199/company_search](https://github.com/tejaoleti199/company_search)

A static search page over 600 made-up companies.

- `index.html`: page, styles and interface code
- `search.js`: search and ranking logic
- `companies.csv`: the data

## Run locally

```sh
npm run serve
```

Open the local URL printed by the server. Alternatively, use any static server, for example:

```sh
npx serve .
```

## Test

```sh
npm test
```

The Node test suite checks the CSV shape, fuzzy name matching, old-name matching, company-number matching, no-match behavior, and edit distance.

## Deploy

The repository includes a GitHub Actions workflow that runs the tests and deploys the static files to GitHub Pages after every push to `main`.

After the first workflow run, enable Pages in GitHub repository settings if needed:

1. Open **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.

## Submission folders

- `ai-chats/`: full, unedited AI chat exports.
- `video/`: the 5–10 minute project walkthrough.

## Architecture

Every keystroke scans all rows. This suits 600 companies but not the full register. That would need a server-side search index.
