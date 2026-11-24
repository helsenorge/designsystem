export type TokenType = 'core' | 'color' | 'component' | 'brand' | 'legacy' | 'other';

export const tokenTypes: TokenType[] = ['core', 'color', 'component', 'brand', 'legacy', 'other'];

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
    const name = token.name.toLowerCase();
    const value = normalize(token.value);
    return terms.every(term => name.includes(term) || value.includes(normalize(term)));
  });
};
