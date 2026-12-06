// Builds apps-script/Code.min.gs: the script as ONE line without comments.
// Phones paste into the Apps Script editor as if typing, which re-indents every line and
// auto-completes comments (" * ", " */") – a multi-line script arrives broken. One line survives.
import { readFileSync, writeFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const src = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const { code } = transformSync(src, {
  loader: 'js',
  minifyWhitespace: true,
  minifySyntax: true,
  // keep every function name: Apps Script calls doGet/doPost/einrichten by name
  minifyIdentifiers: false,
  target: 'es2019',
  charset: 'utf8',
  legalComments: 'none',
});
const oneLine = code.trim();
if (oneLine.includes('\n')) throw new Error('Code.min.gs must be a single line');
writeFileSync(new URL('../apps-script/Code.min.gs', import.meta.url), oneLine);
console.log(`apps-script/Code.min.gs: ${oneLine.length} Zeichen, 1 Zeile`);
