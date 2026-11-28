// Builds the static site: every content/<slug>.json page is rendered through
// templates/layout.html into dist/. No dependencies; run with `npm run build`.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const site = JSON.parse(readFileSync('site.json', 'utf8'));
const layout = readFileSync('templates/layout.html', 'utf8');
const nav = readFileSync('templates/nav.html', 'utf8');

function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error(`Missing value for {{${key}}}`);
    return values[key];
  });
}

rmSync('dist', { recursive: true, force: true });

const pages = readdirSync('content').filter((file) => file.endsWith('.json'));
for (const file of pages) {
  const slug = file.replace(/\.json$/, '');
  const page = JSON.parse(readFileSync(join('content', file), 'utf8'));
  const html = render(layout, {
    siteName: site.name,
    lang: site.lang,
    pageTitle: page.metaTitle ?? `${page.title} | ${site.name}`,
    description: page.description,
    nav,
    body: page.body,
    year: String(new Date().getFullYear()),
  });
  const out = slug === 'index' ? 'dist/index.html' : `dist/${slug}/index.html`;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`built ${out}`);
}
