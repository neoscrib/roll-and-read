# Roll & Read

A small, responsive reading game built with HTML, CSS, and JavaScript. No runtime dependencies or account required.

## Run locally

Requires Node.js 24 or newer. The webpage itself runs in a modern browser.

```sh
npm run dev
```

Open http://localhost:5173. Set `PORT` to use a different port.

```sh
npm install
npm test
npm run build
npm run preview
```

The build copies the six public files into `dist/`, ready for static hosting. Development and building need no packages; `npm install` installs the DOM emulator used by the interaction tests.

## Docker and GHCR

Build and run locally:

```sh
docker build -t roll-and-read .
docker run --rm -p 8080:80 roll-and-read
```

Open http://localhost:8080. The multi-stage image builds the static site with Node.js and serves it with nginx on port 80.

The workflow in `.github/workflows/docker.yml` builds and pushes to GHCR on every push to `main`. It can also be started manually from the repository's **Actions** tab. It publishes `ghcr.io/neoscrib/roll-and-read:latest` and `ghcr.io/neoscrib/roll-and-read:sha-<full-commit-sha>`. The image name is derived from the repository, so forks use their own owner and repository name.

Authentication uses the built-in `GITHUB_TOKEN` with `packages: write`; no additional repository secret is needed. Once the workflow has published an image, run it with:

```sh
docker run --rm -p 8080:80 ghcr.io/neoscrib/roll-and-read:latest
```

For a private GHCR package, authenticate with `docker login ghcr.io` using a token with `read:packages` before pulling. To allow anonymous pulls, change the package's visibility to public in GitHub's package settings.

## GitOps deployment

The game runs at https://rr.myapps.dev. Its Kubernetes Deployment, Service and HTTPRoute are managed by Flux from private `neoscrib/homelab-gitops`, not from this source repository.

Successful main builds publish a full-SHA GHCR tag, then dispatch the private GitOps image updater with the app ID and actual published tag. The updater validates and commits the YAML image selection; Flux deploys that Git change automatically. PRs test without publishing or deploying. The public source/package stay public, while the GitOps repository and dispatch credential remain private.

See [.github/GITOPS.md](.github/GITOPS.md) for the Actions Secret, verification and rollback. Do not manually apply the old source `k8s/` manifest alongside Flux. Browser progress is localStorage and survives server deployments.

## Play

1. Choose Kindergarten or grades 1–12.
2. Roll a physical die and select its column header, or choose **Roll for me**.
3. Read a word in the matching column.
4. Choose a preset or custom color and click the word to mark it as read. A second click with the same color clears it; a different color recolors it. **Erase** clears colors.

There are exactly six table rows: one row of die faces and five rows containing 30 words. **New words** shuffles a new board from the grade's 60-word pool. **Start over** clears colors. Both ask before clearing an in-progress board. Changing grade preserves the current board for each level.

The webpage uses a dark theme. **Print** opens the browser's print dialog for the current board. The same layout works with Ctrl+P / Cmd+P: a black-and-white worksheet with the grade, name/date lines, short instructions, and all six columns. It uses white backgrounds and clears color fills and checkmarks on paper so the worksheet can be colored by hand. The screen board and saved progress stay intact. You can also choose your browser's Save as PDF destination.

The board, colors, selected grade, and reading progress are stored locally in the current browser. If browser storage is unavailable, the game still works for the current visit. Progress does not sync between devices.

Word pools are in `words.js`. They progress from sight words and simple consonant-vowel-consonant words to advanced vocabulary. These are curated practice levels, not a formal curriculum, assessment, or standards-aligned word list; select the level appropriate to the individual reader.

The interface supports keyboard navigation, screen reader status announcements, native color selection, high-contrast text on custom colors, and reduced-motion preferences. Longer vocabulary boards scroll horizontally on narrow screens to keep whole words readable. Fonts load from Google Fonts when available, with local fallbacks.
