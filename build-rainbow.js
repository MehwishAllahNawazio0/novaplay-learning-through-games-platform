'use strict';
// Puts the navbar, footer and background of nv_sections.html into rainbow-paint.html.
const fs = require('node:fs');
const path = require('node:path');
const file = name => path.join(__dirname, name);
const landing = fs.readFileSync(file('nv_sections.html'), 'utf8');

function part(pattern, label) {
  const match = landing.match(pattern);
  if (!match) throw new Error(`Not found in nv_sections.html: ${label}`);
  return match[0].replace(/href="#/g, 'href="nv_sections.html#');
}

const links = landing.split('</head>')[0].match(/<link\b[^>]*>/g) || [];
const parts = {
  HEAD: [...links, part(/<style id="space-bg-styles">[\s\S]*?<\/style>/, 'background style')].join('\n'),
  BG: part(/<div class="space-bg"[\s\S]*?(?=(<!--[^>]*-->\s*)?<header class="site-header")/, 'background'),
  HEADER: part(/<header class="site-header"[\s\S]*?(?=<main[\s>])/, 'navbar'),
  FOOTER: part(/<footer class="nv-footer"[\s\S]*?<\/footer>/, 'footer'),
  SCRIPT: '<script src="script.js"></script>'
};

let page = fs.readFileSync(file('rainbow-paint.html'), 'utf8');
for (const [key, html] of Object.entries(parts)) {
  page = page.replace(new RegExp(`<!--NV:${key}-->[\\s\\S]*?<!--/NV:${key}-->`), () => `<!--NV:${key}-->${html}<!--/NV:${key}-->`);
}
fs.writeFileSync(file('rainbow-paint.html'), page);
console.log('Done: navbar, footer and background added to rainbow-paint.html');
