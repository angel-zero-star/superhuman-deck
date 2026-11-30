#!/usr/bin/env node
/* Waits until comments are submitted from the deck, prints them, then exits.
   Claude runs this in the background: when it exits, Claude wakes up and makes the changes.

   Usage: node scripts/wait-for-comments.mjs
*/
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'comments.json');
const read = () => { try { return JSON.parse(readFileSync(FILE, 'utf8')); } catch { return null; } };

function check() {
  const d = read();
  if (!d) return false;
  /* Anything still marked submitted is waiting, even if it came in while Claude was busy */
  const todo = d.comments.filter((c) => c.status === 'submitted');
  if (!todo.length) return false;
  console.log(`${todo.length} comment(s) waiting:\n`);
  todo.forEach((c) => console.log(`#${c.n} [${c.id}] slide ${c.slide} (${c.slideTitle}) at ${c.x},${c.y} on "${c.target}"\n   ${c.text}\n`));
  return true;
}

if (!check()) {
  const t = setInterval(() => { if (check()) { clearInterval(t); process.exit(0); } }, 1500);
}
