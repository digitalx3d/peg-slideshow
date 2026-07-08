#!/usr/bin/env node
// Scans ../photos (including subfolders) and writes photos/manifest.json — a
// plain sorted list of image paths relative to photos/. Zero dependencies; run
// with `node scripts/generate-manifest.mjs` from the repo root (or from
// anywhere; paths are resolved relative to this file).
//
// This is the resync mechanism: when family adds more photos to the Dropbox
// folder, re-download them into photos/, rerun this script, commit. Subfolders
// (e.g. photos/Karen/) are preserved — no need to flatten first.

import { readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const photosDir = join(here, '..', 'photos');

// Image extensions we treat as slideshow-eligible.
const IMAGE_RE = /\.(jpe?g|png|gif|webp|avif|bmp|tiff?)$/i;

// Recursively collect image paths, expressed relative to photosDir with POSIX
// forward slashes (e.g. "Karen/IMG_0001.jpg") so they work as URLs on every
// platform. `prefix` is the relative path built up so far.
function collect(dir, prefix) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? prefix + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      out.push(...collect(join(dir, entry.name), rel));
    } else if (entry.isFile() && IMAGE_RE.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

const files = collect(photosDir, '')
  // Case-insensitive, numeric-aware sort so timestamp-based names track
  // chronologically and IMG_2 sorts before IMG_10. Applied to the full
  // relative path, so photos group by subfolder.
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

// Canonical data file — the human-readable list you can eyeball or feed to
// other tooling.
const jsonPath = join(photosDir, 'manifest.json');
writeFileSync(jsonPath, JSON.stringify(files, null, 2) + '\n');

// Loadable wrapper the slideshow actually reads. A plain <script> tag is used
// instead of fetch() so the show works when index.html is opened directly from
// disk (file://), where browsers block fetch() of local JSON. Same list, same
// rerun keeps both in sync.
const jsPath = join(photosDir, 'manifest.js');
writeFileSync(jsPath, 'window.PHOTO_MANIFEST = ' + JSON.stringify(files, null, 2) + ';\n');

console.log(`Wrote ${files.length} photo${files.length === 1 ? '' : 's'} to photos/manifest.json and photos/manifest.js`);
