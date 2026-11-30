#!/usr/bin/env node
/* Export every slide to a PDF, one 1920x1080 page per slide.
   Videos become their poster frame. Prototypes show the poster and a link.

   Usage:
     npm run pdf                         light theme -> dist/angelo-wellens-portfolio.pdf
     npm run pdf -- --theme dark
     npm run pdf -- --out somewhere.pdf

   Uses your installed Google Chrome. If you do not have Chrome, run
   "npx playwright install chromium" once and it will use that instead.
*/
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const get = (flag, def) => { const i = args.indexOf(flag); return i === -1 ? def : args[i + 1]; };
const theme = get('--theme', 'light');
const out = resolve(get('--out', join(root, 'dist/angelo-wellens-portfolio.pdf')));

async function launch() {
  try { return await chromium.launch({ channel: 'chrome' }); }
  catch (e) {
    try { return await chromium.launch(); }
    catch (e2) {
      console.error('Could not start Chrome. Install Google Chrome, or run: npx playwright install chromium');
      process.exit(1);
    }
  }
}

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const url = pathToFileURL(join(root, 'index.html')).href + `?print=1&theme=${encodeURIComponent(theme)}`;
await page.goto(url, { waitUntil: 'load' });
const info = await page.evaluate(() => window.__deckReady);
if (!info) { console.error('The deck did not start in print mode.'); process.exit(1); }
await page.emulateMedia({ media: 'print' });

mkdirSync(dirname(out), { recursive: true });
await page.pdf({
  path: out,
  width: '1920px',
  height: '1080px',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 }
});
await browser.close();

/* Check the page count matches the slide count. */
const pdf = readFileSync(out, 'latin1');
const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`Saved ${out}`);
console.log(`${pages} pages for ${info.pages} slides${pages === info.pages ? '' : ' (mismatch, check for overflowing slides)'}`);
if (info.todos) console.log(`Note: ${info.todos} slides still contain TODO.`);
if (errors.length) { console.error('Page errors:\n  ' + errors.join('\n  ')); process.exit(1); }
if (pages !== info.pages) process.exit(1);
