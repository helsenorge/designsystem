import { describe, expect, it } from 'vitest';

import { filterTokens, getColorCategory, getTokenType, parseTokenNames, sortTokens, type Token } from './tokenUtils';

const tokens: Token[] = [
  { name: '--core-color-blueberry-500', value: '#188097', type: 'core', inProduction: true },
  { name: '--color-action-graphics-dark-hover', value: '#126f87', type: 'color', inProduction: true },
  { name: '--color-action-border-active', value: '#188097', type: 'color', inProduction: false },
  { name: '--component-lightbox-background', value: 'rgb(0, 0, 0)', type: 'component', inProduction: true },
  { name: '--color-action-graphics-onlight', value: '#188097', type: 'legacy', inProduction: true },
];

describe('tokenUtils', () => {
  describe('parseTokenNames', () => {
    it('returns custom property names declared in css', () => {
      const css = ':root {\n  --color-a: #fff;\n  --core-b : #000;\n  color: red;\n}';
      expect(Array.from(parseTokenNames(css))).toEqual(['--color-a', '--core-b']);
    });
  });

  describe('getTokenType', () => {
    const legacy = new Set(['--color-old', '--color-both']);
    const current = new Set(['--color-both']);

    it('detects type from the name prefix', () => {
      expect(getTokenType('--core-color-banana-50', legacy, current)).toBe('core');
      expect(getTokenType('--component-statusdot-x', legacy, current)).toBe('component');
      expect(getTokenType('--brand-color-x', legacy, current)).toBe('brand');
      expect(getTokenType('--desktop-h1', legacy, current)).toBe('other');
    });

    it('marks tokens only found in the legacy file as legacy', () => {
      expect(getTokenType('--color-old', legacy, current)).toBe('legacy');
      expect(getTokenType('--color-both', legacy, current)).toBe('color');
    });
  });

  describe('filterTokens', () => {
    it('returns everything for an empty filter', () => {
      expect(filterTokens(tokens, { query: '', types: [] })).toHaveLength(tokens.length);
    });

    it('matches on name part', () => {
      expect(filterTokens(tokens, { query: 'active', types: [] }).map(t => t.name)).toEqual(['--color-action-border-active']);
    });

    it('matches on color value, ignoring case and whitespace', () => {
      expect(filterTokens(tokens, { query: '#188097', types: [] })).toHaveLength(3);
      expect(filterTokens(tokens, { query: 'RGB(0,0,0)', types: [] })).toHaveLength(1);
    });

    it('requires every search term to match', () => {
      expect(filterTokens(tokens, { query: 'action #188097', types: [] }).map(t => t.name)).toEqual([
        '--color-action-border-active',
        '--color-action-graphics-onlight',
      ]);
    });

    it('can show only tokens that are not in production', () => {
      expect(filterTokens(tokens, { query: '', types: [], onlyNotInProduction: true }).map(t => t.name)).toEqual([
        '--color-action-border-active',
      ]);
    });

    it('can show only legacy tokens', () => {
      expect(filterTokens(tokens, { query: '', types: [], onlyLegacy: true }).map(t => t.name)).toEqual([
        '--color-action-graphics-onlight',
      ]);
    });

    it('filters on semantic color category', () => {
      const result = filterTokens(tokens, { query: '', types: [], colorCategory: 'action' }).map(t => t.name);
      expect(result).toHaveLength(3);
      expect(filterTokens(tokens, { query: '', types: [], colorCategory: 'help' })).toHaveLength(0);
      expect(filterTokens(tokens, { query: '', types: [], colorCategory: 'all' })).toHaveLength(tokens.length);
    });

    it('filters on token type, combined with search', () => {
      expect(filterTokens(tokens, { query: '#188097', types: ['core', 'legacy'] }).map(t => t.type)).toEqual(['core', 'legacy']);
    });
  });

  describe('getColorCategory', () => {
    it('returns the category of semantic color tokens only', () => {
      expect(getColorCategory('--color-notification-info-text')).toBe('notification');
      expect(getColorCategory('--core-color-banana-50')).toBeUndefined();
    });
  });

  describe('sortTokens', () => {
    const t = (name: string, value: string): Token => ({ name, value, type: 'color', inProduction: true });

    it('sorts by name', () => {
      expect(sortTokens([t('--b', '#fff'), t('--a', '#000')], 'name').map(x => x.name)).toEqual(['--a', '--b']);
    });

    it('sorts greys first (light to dark), then by hue, with non-colors last and equal values together', () => {
      const sorted = sortTokens(
        [
          t('--font', '16px'),
          t('--blue-2', '#188097'),
          t('--black', '#000'),
          t('--red', '#c83521'),
          t('--white', '#fff'),
          t('--blue-1', '#188097'),
        ],
        'color'
      );
      expect(sorted.map(x => x.name)).toEqual(['--white', '--black', '--red', '--blue-1', '--blue-2', '--font']);
    });
  });
});
