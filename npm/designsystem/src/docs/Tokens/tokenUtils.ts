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
  /** Hide tokens that are not yet published on helsenorge.no */
  hideNotInProduction?: boolean;
  /** Hide tokens that are being phased out */
  hideLegacy?: boolean;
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

export const isTransparent = (value: string): boolean => {
  const v = value.trim().toLowerCase().replace(/\s+/g, '');
  return v === 'transparent' || /^#([0-9a-f]{3}0|[0-9a-f]{6}00)$/.test(v) || /^(rgba|hsla)\(.*[,/]0(\.0+)?%?\)$/.test(v);
};

const normalize = (text: string): string => text.toLowerCase().replace(/\s+/g, '');

export const getColorCategory = (name: string): string | undefined => (name.startsWith('--color-') ? name.split('-')[3] : undefined);

export const filterTokens = (tokens: Token[], filter: TokenFilter): Token[] => {
  const terms = filter.query.toLowerCase().split(/\s+/).filter(Boolean);
  const { types, onlyNotInProduction, onlyLegacy, hideNotInProduction, hideLegacy, colorCategory } = filter;

  const matchesQuery = ({ name, value }: Token): boolean => {
    const lowerName = name.toLowerCase();
    const normalizedValue = normalize(value);
    return terms.every(term => lowerName.includes(term) || normalizedValue.includes(normalize(term)));
  };

  return tokens.filter(token => {
    const isLegacy = token.type === 'legacy';
    const matchesType = types.length === 0 || types.includes(token.type);
    const matchesCategory = !colorCategory || colorCategory === 'all' || getColorCategory(token.name) === colorCategory;
    const matchesProductionFilter = (!onlyNotInProduction || !token.inProduction) && (!hideNotInProduction || token.inProduction);
    const matchesLegacyFilter = (!onlyLegacy || isLegacy) && (!hideLegacy || !isLegacy);

    return matchesType && matchesProductionFilter && matchesLegacyFilter && matchesCategory && matchesQuery(token);
  });
};

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const parseRgb = (value: string): Rgb | undefined => {
  const color = value.trim().toLowerCase();

  const hex = color.match(/^#([0-9a-f]+)$/)?.[1];
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const digits = hex.length <= 4 ? hex.replace(/./g, char => char + char) : hex;
    const channel = (start: number): number => parseInt(digits.slice(start, start + 2), 16);
    return { r: channel(0), g: channel(2), b: channel(4) };
  }

  const rgb = color.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (rgb) {
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
  }

  return undefined;
};

const getHue = (r: number, g: number, b: number, max: number, delta: number): number => {
  if (max === r) return ((g - b) / delta) % 6;
  if (max === g) return (b - r) / delta + 2;
  return (r - g) / delta + 4;
};

const rgbToHsl = ({ r: red, g: green, b: blue }: Rgb): Hsl => {
  const [r, g, b] = [red, green, blue].map(channel => channel / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) return { h: 0, s: 0, l };

  const s = delta / (1 - Math.abs(2 * l - 1));
  const h = (getHue(r, g, b, max, delta) * 60 + 360) % 360;
  return { h, s, l };
};

const parseHsl = (value: string): Hsl | undefined => {
  const rgb = parseRgb(value);
  return rgb && rgbToHsl(rgb);
};

const GREY_SATURATION_LIMIT = 0.05;

const compareByName = (a: Token, b: Token): number => a.name.localeCompare(b.name);

interface ColoredToken {
  token: Token;
  hsl: Hsl | undefined;
}

const compareByColor = (a: ColoredToken, b: ColoredToken): number => {
  // Tokens without a color value (e.g. font sizes) come last
  if (!a.hsl || !b.hsl) {
    return Number(!a.hsl) - Number(!b.hsl);
  }

  // Greys come before colors
  const aIsGrey = a.hsl.s < GREY_SATURATION_LIMIT;
  const bIsGrey = b.hsl.s < GREY_SATURATION_LIMIT;
  if (aIsGrey !== bIsGrey) {
    return aIsGrey ? -1 : 1;
  }

  const hueDifference = aIsGrey ? 0 : Math.round(a.hsl.h) - Math.round(b.hsl.h);
  const lightnessDifference = b.hsl.l - a.hsl.l;
  return hueDifference || lightnessDifference;
};

// Identical colors end up next to each other. Non-color values are only ordered by name
const compareByValue = (a: ColoredToken, b: ColoredToken): number => (a.hsl ? a.token.value.localeCompare(b.token.value) : 0);

export const sortTokens = (tokens: Token[], sort: TokenSort): Token[] => {
  if (sort === 'name') {
    return [...tokens].sort(compareByName);
  }

  return tokens
    .map(token => ({ token, hsl: parseHsl(token.value) }))
    .sort((a, b) => compareByColor(a, b) || compareByValue(a, b) || compareByName(a.token, b.token))
    .map(({ token }) => token);
};
