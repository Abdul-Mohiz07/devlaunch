// tsc copies only code: the lessons have to be copied next to it
import fs from 'node:fs';
const from = new URL('../src/curriculum/content/', import.meta.url);
const to = new URL('../dist/curriculum/content/', import.meta.url);
fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
