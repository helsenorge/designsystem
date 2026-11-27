export type TokenType = 'core' | 'color' | 'component' | 'brand' | 'legacy' | 'other';

// Legacy has its own filter, so it is not part of the type checkboxes
export const tokenTypes: TokenType[] = ['core', 'color', 'component', 'brand', 'other'];

export const colorCategories = ['action', 'base', 'destructive', 'disabled', 'help', 'notification'] as const;
export type ColorCategory = (typeof colorCategories)[number];

export type TokenSort = 'name' | 'color';

export const getTokenTypeLabel = (type: TokenType): string => (type === 'other' ? 'andre' : type);

export interface Token {
  name: string;
  value: string;
  type: TokenType;
  inProduction: boolean;
}

export interface TokenFilter {
  query: string;
  types: TokenType[];
  /** Only show tokens that are not yet published on helsenorge.no */
  onlyNotInProduction?: boolean;
  /** Only show tokens that are being phased out */
  onlyLegacy?: boolean;
  /** Only show semantic color tokens in this category, e.g. --color-action-* */
  colorCategory?: ColorCategory | 'all';
}

export const parseTokenNames = (css: string): Set<string> => new Set(Array.from(css.matchAll(/^\s*(--[\w-]+)\s*:/gm), match => match[1]));

export const getTokenType = (name: string, legacyNames: Set<string>, currentNames: Set<string>): TokenType => {
  if (legacyNames.has(name) && !currentNames.has(name)) {
    return 'legacy';
  }
  const prefix = name.split('-')[2];
  if (prefix === 'core' || prefix === 'color' || prefix === 'component' || prefix === 'brand') {
    return prefix;
  }
  return 'other';
};

export const isColorValue = (value: string): boolean => /^(#|rgb|hsl)/i.test(value.trim());

const normalize = (text: string): string => text.toLowerCase().replace(/\s+/g, '');

/**
 * Every whitespace-separated term in the query must match either the token name
 * (e.g. "active", "blueberry") or its value (e.g. "#188097").
 */
export const filterTokens = (tokens: Token[], filter: TokenFilter): Token[] => {
  const terms = filter.query
    .toLowerCase()
    .split(/\s+/)
    .filter(term => term.length > 0);

  return tokens.filter(token => {
    if (filter.types.length > 0 && !filter.types.includes(token.type)) {
      return false;
    }
    if (filter.onlyNotInProduction && token.inProduction) {
      return false;
    }
    if (filter.onlyLegacy && token.type !== 'legacy') {
      return false;
    }
    if (filter.colorCategory && filter.colorCategory !== 'all' && getColorCategory(token.name) !== filter.colorCategory) {
      return false;
    }
    const name = token.name.toLowerCase();
    const value = normalize(token.value);
    return terms.every(term => name.includes(term) || value.includes(normalize(term)));
  });
};

export const getColorCategory = (name: string): string | undefined => (name.startsWith('--color-') ? name.split('-')[3] : undefined);

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const parseHsl = (value: string): Hsl | undefined => {
  const v = value.trim().toLowerCase();
  let r: number;
  let g: number;
  let b: number;

  const hex = v.match(/^#([0-9a-f]{3,8})$/);
  const rgb = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (hex && [3, 4, 6, 8].includes(hex[1].length)) {
    const digits = hex[1].length <= 4 ? hex[1].replace(/./g, c => c + c) : hex[1];
    r = parseInt(digits.slice(0, 2), 16);
    g = parseInt(digits.slice(2, 4), 16);
    b = parseInt(digits.slice(4, 6), 16);
  } else if (rgb) {
    [r, g, b] = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  } else {
    return undefined;
  }

  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };

  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
};

const compareByName = (a: Token, b: Token): number => a.name.localeCompare(b.name);

/**
 * "color": greys first (light to dark), then by hue and lightness. Tokens with the exact same value end up
 * next to each other. Tokens without a color value (e.g. font sizes) come last.
 */
export const sortTokens = (tokens: Token[], sort: TokenSort): Token[] => {
  if (sort === 'name') {
    return [...tokens].sort(compareByName);
  }

  const withHsl = tokens.map(token => ({ token, hsl: parseHsl(token.value) }));
  return withHsl
    .sort((a, b) => {
      if (!a.hsl || !b.hsl) {
        return a.hsl ? -1 : b.hsl ? 1 : compareByName(a.token, b.token);
      }
      const aGrey = a.hsl.s < 0.05;
      const bGrey = b.hsl.s < 0.05;
      if (aGrey !== bGrey) return aGrey ? -1 : 1;
      if (aGrey) {
        return b.hsl.l - a.hsl.l || a.token.value.localeCompare(b.token.value) || compareByName(a.token, b.token);
      }
      return (
        Math.round(a.hsl.h) - Math.round(b.hsl.h) ||
        b.hsl.l - a.hsl.l ||
        a.token.value.localeCompare(b.token.value) ||
        compareByName(a.token, b.token)
      );
    })
    .map(item => item.token);
};
