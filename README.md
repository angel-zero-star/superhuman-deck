# Portfolio deck

A keyboard-first HTML presentation for the Superhuman Docs interview.
Plain HTML, CSS and JS. No framework, no build step, works offline.

**Live deck: https://angel-zero-star.github.io/superhuman-deck/**

Open it in a desktop browser and use the arrow keys, or `⌘K` to jump anywhere.
Add a slide number to link straight to a slide, e.g. `…/superhuman-deck/#12`.

The visual style comes from the Figma Slides deck: Inter, a 128px grid, a header line,
uppercase labels, hairline cards, pill tags and the blue grain gradient.
Slide 1 is a word-for-word port of Figma slide 1.

## Run it

Either open `index.html` straight from the folder (double-click works), or serve it:

```
npm run serve          # http://localhost:5194
```

Node is only needed for the server and the scripts below. Run `npm install` once in this folder.
That installs a private copy of ffmpeg and the Playwright driver. The deck itself never needs them.

## Keys

| Key | What it does |
| --- | --- |
| `→` `Space` `PgDn` | Next slide |
| `←` `Shift Space` `PgUp` | Previous slide |
| `Home` `End` | First or last slide |
| `1` `2` … | Type a slide number to jump (e.g. `1` `2` for slide 12), or press Enter to go now |
| `⌘K` / `Ctrl K` | Command palette: jump to any slide, section or command. Type `todo` to list unfinished slides |
| `P` | Presenter window with notes, next slide, elapsed time and your time plan |
| `N` | Notes on this screen, for rehearsing |
| `L` | On a prototype slide: switch between live prototype and recording |
| `T` | Light or dark |
| `B` | Blank screen |
| `F` | Full screen |
| `C` | Comment mode: pin comments on a slide for Claude (local server only) |
| `?` | Shortcut list |
| `Esc` | Close whatever is open |

The URL keeps your place (`index.html#12`), so a reload stays on the same slide.

## Comment mode

Press `C` (or pick "Comment mode" in `⌘K`). Click any spot on a slide, write what should change and
press Enter. A numbered pin marks the spot. Add as many as you like, across slides, then press
**Submit to Claude**.

While a Claude session is watching (`node scripts/wait-for-comments.mjs` running in the background),
submitting wakes it up. Claude makes the changes, writes a short reply on each comment and the pin turns
green. If a change is not right, open the pin and press "Not right, reopen", then submit again.

Pin colours: violet is not submitted yet, black is with Claude, green is done.
**Clear done** removes all green pins on every slide. Drafts and comments still with Claude stay.
Comments are saved in `comments.json` and need the local server, so they do not work from file://.
Pins only show in comment mode, never while presenting or in the PDF.

## Edit content

All content lives in `slides.js`, one object per slide. Move objects to reorder.
Add `hidden: true` to skip a slide without deleting it.
The field list for every template is at the top of `slides.js`.

Anything containing `TODO` is highlighted on the slide. Wrap words in `**double asterisks**` for bold.

### Add a slide

Copy an existing slide object of the type you want and change its fields. For example:

```js
{
  type: 'split',
  section: 'Parco',              // right side of the header line
  label: 'Design approach',      // left side of the header line
  sublabel: 'Onboarding',
  title: 'Parco: onboarding',    // used in Cmd+K and the presenter window
  heading: 'Onboarding in under a minute',
  body: ['First paragraph.', 'Second paragraph.'],
  media: { src: 'assets/video/parco-onboarding.mp4', caption: 'Recorded on iOS' },
  minutes: 1.5,
  notes: 'What to say.'
}
```

Templates: `title`, `case`, `statement`, `split`, `video`, `prototype`, `compare`,
`process`, `metrics`, `grid`, `closing`.

### Add a video

1. Put the raw screen recording in `assets/raw/` (any of .mov .mp4 .m4v .webm .mkv, or an animated .gif).
2. Run `npm run compress`. This makes `assets/video/<name>.mp4` (H.264, max 1920 wide,
   30 fps, no audio, fast start) and `assets/video/<name>.jpg` as the poster frame.
3. Point a slide at it: `media: { src: 'assets/video/<name>.mp4' }`. The poster is found automatically.

Options:

```
npm run compress -- --crf 22        # higher quality, bigger file (default 24)
npm run compress -- --fps 60        # keep fast UI motion smooth (default 30)
npm run compress -- --poster 3      # take the poster frame at 3 seconds
npm run compress -- --force         # redo files that are already up to date
npm run compress -- path/to/a.mov   # compress specific files
```

Only the current and next slide load their videos, and only the current one plays.
A missing file shows a "TODO: add assets/…" box instead of breaking the slide.

### Add a live prototype

Use the `prototype` slide. `url` can be a Figma or Framer link, or a local HTML build in
`assets/prototypes/` (works offline). Always set `fallback` to a recording:

```js
{
  type: 'prototype',
  heading: 'Try the flow',
  url: 'https://www.figma.com/proto/…',
  publicUrl: 'https://www.figma.com/proto/…',   // the link printed in the PDF
  fallback: { src: 'assets/video/flow.mp4' },
  fallbackFirst: false                          // true starts on the recording
}
```

If the prototype has not loaded after 8 seconds, or you are offline, the slide switches to
the recording. Press `L` to switch manually. Clicking into a prototype gives it the keyboard.
Click anywhere outside it to get the deck keys back.

## Export the PDF

```
npm run pdf            # light, dist/angelo-wellens-portfolio.pdf
npm run pdf:dark       # dark version
```

This uses your installed Google Chrome. If you do not have it, run `npx playwright install chromium` once.
Each slide becomes one 1920×1080 page. Videos become their poster frame, prototypes show the
recording's poster plus the `publicUrl` as a clickable link, and before and after sliders are
shown side by side. The script checks that the page count matches the slide count and tells you
how many slides still contain TODO.

To preview the print layout in a browser, open `index.html?print=1`.

## Files

```
index.html            deck shell
presenter.html        presenter window (opened with P)
comments.json         comments from comment mode
slides.js             all content
css/deck.css          tokens, templates and print layout
js/deck.js            engine: rendering, keys, palette, media, presenter, print
js/comments.js        comment mode
js/blob.js            liquid gradient (WebGL), with a CSS fallback
assets/fonts/         Inter, self-hosted, with licence
assets/img/           images, thumbnails, blob.webp (the gradient from Figma)
assets/video/         compressed videos and posters
assets/raw/           raw recordings (input for npm run compress)
assets/prototypes/    local prototypes for the live slide
scripts/              serve.mjs (server + comments API), wait-for-comments.mjs, compress.mjs, export-pdf.mjs
```

## Change the look

Colours and sizes are tokens at the top of `css/deck.css`, with one set per theme.
Sizes are written in Figma pixels at 1920 wide, as `calc(48 * var(--px))`. To copy a value
from Figma, use the same number.
