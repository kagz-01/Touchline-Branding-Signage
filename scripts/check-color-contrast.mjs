import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector,
  tokens: Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*(#[\da-f]{6})\s*;/gi)]
      .map(([, name, value]) => [name, value.toLowerCase()]),
  ),
}));

const paletteSelectors = [
  ['Fallback light', (selector) => selector.includes(':root,')],
  ['Fallback dark', (selector) => selector.includes('.dark,') && selector.includes("[data-theme='dark']")],
  ['Branding light', (selector) => selector.includes("[data-brand='branding']") && !selector.includes('.dark') && !selector.includes("[data-theme='dark']")],
  ['Branding dark', (selector) => selector.includes("html.dark[data-brand='branding']")],
  ['Signage light', (selector) => selector.includes("[data-brand='signage']") && !selector.includes('.dark') && !selector.includes("[data-theme='dark']")],
  ['Signage dark', (selector) => selector.includes("html.dark[data-brand='signage']")],
  ['Hub light', (selector) => selector.includes("[data-brand='hub']") && !selector.includes('.dark') && !selector.includes("[data-theme='dark']")],
  ['Hub dark', (selector) => selector.includes("html.dark[data-brand='hub']")],
];

const requiredTokens = [
  '--bg',
  '--surface',
  '--text',
  '--text-muted',
  '--accent',
  '--accent-ink',
  '--accent-text',
  '--accent-focus',
  '--branding-text',
  '--signage-text',
];
const failures = [];

function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [r, g, b] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground, background) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

function blend(foreground, background, opacity) {
  const fg = [1, 3, 5].map((offset) => Number.parseInt(foreground.slice(offset, offset + 2), 16));
  const bg = [1, 3, 5].map((offset) => Number.parseInt(background.slice(offset, offset + 2), 16));
  return `#${fg.map((channel, index) =>
    Math.round(channel * opacity + bg[index] * (1 - opacity))
      .toString(16)
      .padStart(2, '0'),
  ).join('')}`;
}

for (const [name, matches] of paletteSelectors) {
  const rule = rules.find(({ selector, tokens }) =>
    matches(selector) && requiredTokens.every((token) => tokens[token]),
  );

  if (!rule) {
    failures.push(`${name}: theme token block not found`);
    continue;
  }

  const { tokens } = rule;
  const checks = [
    ['body text / background', tokens['--text'], tokens['--bg'], 4.5],
    ['muted text / background', tokens['--text-muted'], tokens['--bg'], 4.5],
    ['accent text / background', tokens['--accent-text'], tokens['--bg'], 4.5],
    ['accent text / surface', tokens['--accent-text'], tokens['--surface'], 4.5],
    ['Branding text / background', tokens['--branding-text'], tokens['--bg'], 4.5],
    ['Branding text / surface', tokens['--branding-text'], tokens['--surface'], 4.5],
    ['Signage text / background', tokens['--signage-text'], tokens['--bg'], 4.5],
    ['Signage text / surface', tokens['--signage-text'], tokens['--surface'], 4.5],
    ['accent text / subtle accent tint', tokens['--accent-text'], blend(tokens['--accent'], tokens['--surface'], 0.1), 4.5],
    ['button text / accent fill', tokens['--accent-ink'], tokens['--accent'], 4.5],
    ['focus indicator / background', tokens['--accent-focus'], tokens['--bg'], 3],
  ];

  for (const [label, foreground, background, minimum] of checks) {
    const value = contrast(foreground, background);
    const result = `${name}: ${label} ${value.toFixed(2)}:1 (minimum ${minimum}:1)`;
    console.log(result);
    if (value < minimum) failures.push(result);
  }
}

if (failures.length) {
  console.error('\nContrast check failed:\n' + failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('\nAll approved theme color pairs meet their contrast thresholds.');
}
