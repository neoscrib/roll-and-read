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
