'use strict';
// Copies the navbar, footer and background of nv_sections.html into the game page.
const fs = require('node:fs');
const path = require('node:path');
const file = name => path.join(__dirname, name);

const landing = fs.readFileSync(file('nv_sections.html'), 'utf8');

function part(label, pattern) {
  const match = landing.match(pattern);
  if (!match) throw new Error(`Not found in nv_sections.html: ${label}`);
  return match[0];
}

const links = landing.split('</head>')[0].match(/<link\b[^>]*>/g) || [];
const parts = {
  HEAD: [...links, part('background style', /<style id="space-bg-styles">[\s\S]*?<\/style>/)].join('\n'),
  BG: part('background', /<div class="space-bg"[\s\S]*?(?=(<!--[^>]*-->\s*)?<header class="site-header")/),
  HEADER: part('navbar', /<header class="site-header"[\s\S]*?(?=<main[\s>])/),
  FOOTER: part('footer', /<footer class="nv-footer"[\s\S]*?<\/footer>/)
};

const toLanding = html => html.replace(/href="#/g, 'href="nv_sections.html#');
parts.HEADER = toLanding(parts.HEADER)
  .replace('class="nav-tab active"', 'class="nav-tab"')
  .replace('class="nav-tab" href="games.html"', 'class="nav-tab active" href="games.html"');
parts.FOOTER = toLanding(parts.FOOTER);

const page = fs.readFileSync(file('little-detective.template.html'), 'utf8')
  .replace(/{{(HEAD|BG|HEADER|FOOTER)}}/g, (_, key) => parts[key]);
fs.writeFileSync(file('little-detective.html'), page);
console.log('Done: little-detective.html is ready.');
