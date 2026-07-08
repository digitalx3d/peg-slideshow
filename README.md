# Peg's Memorial Slideshow

A quiet, looping photo slideshow for Peg's funeral. Plain HTML, CSS, and
JavaScript — no build step, no dependencies. It runs both as a static website
(GitHub Pages) and by opening `index.html` directly from disk (`file://`).

## Running it

- **Locally:** double-click `index.html`, then press **F11** for full screen.
- **On a website:** serve the repo root as a static site (e.g. GitHub Pages);
  the slideshow is `index.html` at the root.

It loops forever, no clicking required. There are no on-screen controls by
design, and the mouse cursor hides itself after a couple of seconds of stillness.

## Adding more photos (the 3-step resync)

Family keeps adding photos to the shared Dropbox folder. When there are new
ones, resync like this:

1. **Re-download** the Dropbox folder and drop the image files into the
   `photos/` folder here. Keep the original filenames. Subfolders are fine and
   are preserved — you can organize by uploader (e.g. `photos/Karen/`,
   `photos/Mike/`) instead of flattening everything into `photos/`.
2. **Rerun the manifest script** from the repo root:
   ```
   node scripts/generate-manifest.mjs
   ```
3. **Commit** the new photos and the updated manifest files.

That's it — the slideshow picks up the new photos on the next load. (Two photos
with the same name are fine as long as they're in different subfolders.)

## How it's wired

- `photos/` holds the images.
- `scripts/generate-manifest.mjs` scans `photos/` and writes two files:
  - `photos/manifest.json` — the plain, sorted list of image paths relative to
    `photos/` (bare filenames, or `Subfolder/name.jpg` for organized uploads).
    The readable record.
  - `photos/manifest.js` — the same list wrapped for the browser. The slideshow
    loads this one via a `<script>` tag so it works when opened straight from
    disk, where browsers block reading a local `.json` file.

  Both are regenerated together every time you run the script; you never edit
  them by hand.
- `index.html` is the whole slideshow (markup, styling, and logic in one file).

## Behavior notes

- Photos are shown in filename order. Many filenames are timestamp-based, so
  this roughly follows chronology.
- Each photo holds for 6–8 seconds (lightly varied so the pacing feels organic)
  with a slow ~1.3-second crossfade and a subtle Ken Burns zoom.
- Mixed portrait and landscape photos are always shown whole, never cropped. The
  empty space around a photo is filled with a softly blurred, darkened copy of
  that same photo over a deep-charcoal background.
- The next photo is preloaded before it's needed, so transitions don't flash.

## Tweaking timing

All timing lives in the `CONFIG` block near the top of the script in
`index.html` (hold time, crossfade length, zoom amount). Arrow-key navigation
and a pause key are already written but switched off; set `ENABLE_KEYS` to
`true` in the same file to turn them on.
