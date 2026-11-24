/* eslint-disable no-console */
import { writeFileSync } from 'fs';

import prettier from 'prettier';

// Henter token-settet som faktisk er publisert i produksjon på helsenorge.no.
// Stylesheet-URLene har hash i filnavnet, så de slås opp fra forsiden hver gang.
const SITE_URL = 'https://helsenorge.no';
const OUTPUT_FILE = 'src/docs/Tokens/productionTokens.json';
const TOKEN_PREFIXES = ['brand', 'color', 'core', 'component', 'pink'];

const fetchText = async url => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} svarte med ${response.status}`);
  }
  return response.text();
};

const html = await fetchText(SITE_URL);
const stylesheetUrls = [...new Set(Array.from(html.matchAll(/href="([^"]+\.css[^"]*)"/g), match => new URL(match[1], SITE_URL).href))];

if (stylesheetUrls.length === 0) {
  throw new Error('Fant ingen stylesheets på forsiden');
}

const tokens = {};
const usedSources = [];

for (const url of stylesheetUrls) {
  const css = await fetchText(url);
  let found = 0;

  for (const [, block] of css.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const [, name, value] of block.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) {
      if (!TOKEN_PREFIXES.includes(name.split('-')[2])) continue;
      const trimmed = value.trim();
      if (tokens[name] !== undefined && tokens[name] !== trimmed) {
        console.warn(`Ulik verdi for ${name}: ${tokens[name]} (beholdt) vs ${trimmed} i ${url}`);
        continue;
      }
      tokens[name] = trimmed;
      found++;
    }
  }

  if (found > 0) usedSources.push(url);
}

if (Object.keys(tokens).length === 0) {
  throw new Error('Fant ingen tokens - har strukturen på helsenorge.no endret seg?');
}

const sorted = Object.fromEntries(Object.entries(tokens).sort(([a], [b]) => a.localeCompare(b)));
const contents = JSON.stringify({ scrapedAt: new Date().toISOString().slice(0, 10), sources: usedSources, tokens: sorted });

const options = await prettier.resolveConfig(OUTPUT_FILE);
writeFileSync(OUTPUT_FILE, await prettier.format(contents, { ...options, filepath: OUTPUT_FILE }));

console.log(`Skrev ${Object.keys(sorted).length} tokens fra ${usedSources.length} stylesheets til ${OUTPUT_FILE}`);
