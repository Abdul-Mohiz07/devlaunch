// Static checks for PowerShell scripts that must run in Windows PowerShell 5.1. Runs on any system with Node.js.
// It does not replace the PowerShell parser (installer-scripts.tests.ps1 uses that on Windows); it catches the
// mistakes that cost a Windows test round: unbalanced brackets or quotes, PowerShell 7-only syntax, and non-ASCII
// text in a file without a UTF-8 BOM (Windows PowerShell 5.1 then reads it as ANSI: an em dash becomes three
// characters, one of which is a closing double quote that ends the string early).
//   node apps/desktop-win/tests/ps-static.mjs <file.ps1> [...]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const OPEN = { '(': ')', '{': '}', '[': ']' };
const CLOSE = new Set([')', '}', ']']);
// PowerShell also accepts typographic quotes as quote characters
const SINGLE = new Set(["'", '\u2018', '\u2019', '\u201A', '\u201B']);
const DOUBLE = new Set(['"', '\u201C', '\u201D', '\u201E']);
const COMMENT_BEFORE = /[\s;(){}|,=&]/;
const PS7_ONLY = [
  [/-Parallel\b/i, 'ForEach-Object -Parallel is PowerShell 7 only'],
  [/-AsByteStream\b/i, '-AsByteStream is PowerShell 6+ only (use -Encoding Byte in 5.1)'],
  [/\butf8NoBOM\b/i, 'utf8NoBOM encoding is PowerShell 6+ only'],
  [/\$PSStyle\b/, '$PSStyle is PowerShell 7.2+ only'],
  [/-SkipCertificateCheck\b/i, '-SkipCertificateCheck is PowerShell 6+ only'],
  [/\bGet-Error\b/i, 'Get-Error is PowerShell 7 only'],
  [/\bJoin-String\b/i, 'Join-String is PowerShell 6.2+ only'],
  [/\bTest-Json\b/i, 'Test-Json is PowerShell 6.1+ only'],
];

/** Returns a list of { line, message } problems for one script's raw bytes. */
export function checkPowerShell(bytes) {
  const problems = [];
  const hasBom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  const text = bytes.toString('utf8').replace(/^\uFEFF/, '');
  const at = (i) => text.slice(0, i).split('\n').length;
  if (!hasBom) {
    const m = /[\u0080-\u{10FFFF}]/u.exec(text);
    if (m) problems.push({ line: at(m.index), message: `non-ASCII character U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} in a file without a UTF-8 BOM (Windows PowerShell 5.1 reads it as ANSI)` });
  }
  for (const quote of ['\u2018', '\u2019', '\u201C', '\u201D']) {
    const i = text.indexOf(quote);
    if (i >= 0) problems.push({ line: at(i), message: `typographic quote U+${quote.codePointAt(0).toString(16).toUpperCase()}: PowerShell treats it as a quote character` });
  }

  // modes: code | sq | dq | hsq | hdq | line | block ; a stack so that "$( ... )" inside a string returns to the string
  const modes = ['code'];
  const brackets = []; // { ch, index, sub: true when it closes a "$(" inside a string }
  const codeChars = []; // the code outside strings and comments, for the syntax checks
  let i = 0;
  const mode = () => modes[modes.length - 1];
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    const m = mode();
    if (m === 'line') {
      if (c === '\n') { modes.pop(); codeChars.push('\n'); }
      i++; continue;
    }
    if (m === 'block') {
      if (c === '#' && n === '>') { modes.pop(); i += 2; continue; }
      if (c === '\n') codeChars.push('\n');
      i++; continue;
    }
    if (m === 'sq') {
      if (SINGLE.has(c)) { if (SINGLE.has(n)) { i += 2; continue; } modes.pop(); }
      if (c === '\n') codeChars.push('\n');
      i++; continue;
    }
    if (m === 'hsq' || m === 'hdq') {
      const end = m === 'hsq' ? "'@" : '"@';
      if (c === '\n') {
        codeChars.push('\n');
        if (text.startsWith(end, i + 1)) { modes.pop(); i += 3; continue; }
      }
      i++; continue;
    }
    if (m === 'dq') {
      if (c === '`') { i += 2; continue; }
      if (DOUBLE.has(c)) { if (DOUBLE.has(n)) { i += 2; continue; } modes.pop(); i++; continue; }
      if (c === '$' && n === '(') { brackets.push({ ch: '(', index: i + 1, sub: true }); modes.push('code'); i += 2; continue; }
      if (c === '$' && n === '{') { const close = text.indexOf('}', i); i = close < 0 ? text.length : close + 1; continue; }
      if (c === '\n') codeChars.push('\n');
      i++; continue;
    }
    // code
    if (c === '`') { codeChars.push(' '); i += 2; continue; }
    if (c === '<' && n === '#') { modes.push('block'); i += 2; continue; }
    if (c === '#' && (i === 0 || COMMENT_BEFORE.test(text[i - 1]))) { modes.push('line'); i++; continue; }
    if (c === '@' && (n === "'" || n === '"') && /^[ \t]*\r?\n/.test(text.slice(i + 2, i + 40))) {
      modes.push(n === "'" ? 'hsq' : 'hdq');
      i = text.indexOf('\n', i); continue;
    }
    if (SINGLE.has(c)) { modes.push('sq'); codeChars.push(' '); i++; continue; }
    if (DOUBLE.has(c)) { modes.push('dq'); codeChars.push(' '); i++; continue; }
    if (c === '$' && n === '{') { const close = text.indexOf('}', i); codeChars.push(' '); i = close < 0 ? text.length : close + 1; continue; }
    if (OPEN[c]) brackets.push({ ch: c, index: i, sub: false });
    else if (CLOSE.has(c)) {
      const top = brackets.pop();
      if (!top) problems.push({ line: at(i), message: `'${c}' closes nothing` });
      else if (OPEN[top.ch] !== c) problems.push({ line: at(i), message: `'${c}' closes the '${top.ch}' opened on line ${at(top.index)}` });
      else if (top.sub) { modes.pop(); i++; continue; }
    }
    codeChars.push(c);
    i++;
  }
  const left = mode();
  if (left === 'sq' || left === 'dq') problems.push({ line: at(text.length), message: 'a string is never closed' });
  if (left === 'hsq' || left === 'hdq') problems.push({ line: at(text.length), message: 'a here-string is never closed' });
  if (left === 'block') problems.push({ line: at(text.length), message: 'a <# comment #> is never closed' });
  for (const b of brackets) problems.push({ line: at(b.index), message: `'${b.ch}' is never closed` });

  // Syntax checks on code only (strings and comments blanked)
  const code = codeChars.join('');
  code.split('\n').forEach((line, index) => {
    if (/\?\?/.test(line)) problems.push({ line: index + 1, message: "'??' (null-coalescing) is PowerShell 7 only" });
    if (/\$[\w:]+\?\./.test(line) || /\}\?\./.test(line)) problems.push({ line: index + 1, message: "'?.' (null-conditional) is PowerShell 7 only" });
    if (/&&|\|\|/.test(line)) problems.push({ line: index + 1, message: "'&&' / '||' pipeline chains are PowerShell 7 only" });
    // "| ?" is the Where-Object alias; any other lone "?" between spaces is the PowerShell 7 ternary operator
    if (/(^|[^|\s])\s+\?\s+[^{\s]/.test(line) && /\s:\s/.test(line)) problems.push({ line: index + 1, message: "'a ? b : c' (ternary) is PowerShell 7 only" });
    for (const [pattern, message] of PS7_ONLY) if (pattern.test(line)) problems.push({ line: index + 1, message });
  });
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let failed = 0;
  for (const file of process.argv.slice(2)) {
    const problems = checkPowerShell(fs.readFileSync(file));
    if (problems.length) failed++;
    console.log(`${problems.length ? 'FAIL' : 'PASS'}  ${file}`);
    for (const p of problems) console.log(`      line ${p.line}: ${p.message}`);
  }
  process.exitCode = failed ? 1 : 0;
}
