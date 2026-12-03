// Mark the Master of Computer Science as completed (results released 26 Nov 2026,
// course WAM 85.313). Updates the bundled React template and the pre-render SEO
// head that sits outside it. Every replacement asserts its exact match count.
const fs = require('fs');

const path = 'D:/Desktop/Tony_personal_website/index.html';

const htmlSafe = (s) => JSON.stringify(s).replace(/<\//g, '<\\/');

function replaceExact(text, oldStr, newStr, expected, label) {
  const hits = text.split(oldStr).length - 1;
  if (hits !== expected) throw new Error(`${label}: expected ${expected} match(es), got ${hits}`);
  return text.split(oldStr).join(newStr);
}

// Search-engine description (meta + JSON-LD), present in both the outer head and the template head.
const SEO_OLD = '— Master of Computer Science at the University of Melbourne.';
const SEO_NEW = '— Master of Computer Science graduate, University of Melbourne.';

const TEMPLATE_EDITS = [
  [SEO_OLD, SEO_NEW, 2, 'template SEO description'],
  ["const ROLES = ['MCS @ Univ. of Melbourne',",
   "const ROLES = ['MCS Graduate · Univ. of Melbourne',", 1, 'hero roles'],
  ["{ t:'cm',  v:'    # MCS @ University of Melbourne' },",
   "{ t:'cm',  v:'    # MCS graduate · University of Melbourne (2026)' },", 1, 'skills.py comment'],
  ["date:'Jul 2024 \u2013 Nov 2026', detail:'Academic focus:",
   "date:'Jul 2024 \u2013 Nov 2026 \u00b7 Graduated', detail:'Completed with a WAM of 85.3 (H1)\\nAcademic focus:", 1, 'education card'],
  ['A <span className="hl-text">Master of Computer Science</span> student at the University of Melbourne,',
   'A recent <span className="hl-text">Master of Computer Science</span> graduate from the University of Melbourne,', 1, 'about intro'],
  ['Currently pursuing MCS at the University of Melbourne.',
   'Recently graduated with an MCS from the University of Melbourne.', 1, 'contact card'],
];

let html = fs.readFileSync(path, 'utf8');
// git autocrlf may have converted the file to CRLF, which breaks the "\n" markers
if (html.includes('\r\n')) html = html.replace(/\r\n/g, '\n');

const open = '<script type="__bundler/template">\n';
const close = '\n  </script>';
const tStart = html.indexOf(open);
if (tStart === -1) throw new Error('template open tag not found');
const tContentStart = tStart + open.length;
const tEnd = html.indexOf(close, tContentStart);

let outer = html.slice(0, tContentStart);
outer = replaceExact(outer, SEO_OLD, SEO_NEW, 2, 'outer SEO description');

let template = JSON.parse(html.slice(tContentStart, tEnd));
for (const [oldStr, newStr, n, label] of TEMPLATE_EDITS) {
  template = replaceExact(template, oldStr, newStr, n, label);
}

fs.writeFileSync(path, outer + htmlSafe(template) + html.slice(tEnd));

// sanity check: template must still round-trip as JSON
const check = fs.readFileSync(path, 'utf8');
const cs = check.indexOf(open) + open.length;
JSON.parse(check.slice(cs, check.indexOf(close, cs)));
console.log('patched', path);
