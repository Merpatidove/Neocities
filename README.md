# Neocities

Bidirectional pipeline for the Neocities site <https://doveman.neocities.org>.

## Site files

The `site/` directory holds all 7 files: `index.html`, `spk.html`,
`pakar-mata.html`, `fuzzy-mata.html`, `kabangsarimap.html`, `script.js`, and
`style.css`.

## Setup

Add the API key as a repository secret named `NEOCITIES_API_TOKEN`. Find it in
Neocities under Settings → (site) → API key.

## Workflow

- A push to `main` deploys `site/` to Neocities.
- Run the "Pull from neocities" workflow manually to download remote files
  into `site/` and commit and push any changes.

The deploy action uses `cleanup: false`, so files that exist only on Neocities
are never deleted.
