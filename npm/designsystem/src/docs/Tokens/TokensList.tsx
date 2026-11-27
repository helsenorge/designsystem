import { useMemo, useState } from 'react';

import productionTokens from './productionTokens.json';
import TokensExample from './TokensExample';
import {
  colorCategories,
  filterTokens,
  getTokenType,
  getTokenTypeLabel,
  parseTokenNames,
  sortTokens,
  tokenTypes,
  type ColorCategory,
  type Token,
  type TokenSort,
  type TokenType,
} from './tokenUtils';
import Checkbox from '../../components/Checkbox';
import FilterSort from '../../components/Filter/FilterSort/FilterSort';
import Search from '../../components/Icons/Search';
import Input from '../../components/Input';
import colorsCss from '../../scss/supernova/styles/colors.css?raw';
import legacyColorsCss from '../../scss/supernova-legacy/styles/legacy-colors.css?raw';

import './styles.scss';

const productionNames = new Set(Object.keys(productionTokens.tokens));
const legacyNames = parseTokenNames(legacyColorsCss);
const currentNames = parseTokenNames(colorsCss);

const readTokens = (): Token[] => {
  const styles = getComputedStyle(document.documentElement);
  const tokens: Token[] = [];
  for (let i = 0; i < styles.length; i++) {
    const name = styles[i];
    if (name.startsWith('--') && !name.startsWith('--core-space')) {
      tokens.push({
        name,
        value: styles.getPropertyValue(name).trim(),
        type: getTokenType(name, legacyNames, currentNames),
        inProduction: productionNames.has(name),
      });
    }
  }
  return tokens;
};

const sortOptions: { value: TokenSort; text: string }[] = [
  { value: 'name', text: 'Navn' },
  { value: 'color', text: 'Fargeverdi' },
];

const categoryLabel = (category: ColorCategory): string => category.charAt(0).toUpperCase() + category.slice(1);

function TokensList(): React.JSX.Element {
  const [tokens] = useState<Token[]>(readTokens);
  const [query, setQuery] = useState('');
  const [onlyNotInProduction, setOnlyNotInProduction] = useState(false);
  const [onlyLegacy, setOnlyLegacy] = useState(false);
  const [colorCategory, setColorCategory] = useState<ColorCategory | 'all'>('all');
  const [sort, setSort] = useState<TokenSort>('name');
  const [types, setTypes] = useState<TokenType[]>([]);

  const filtered = useMemo(
    () => sortTokens(filterTokens(tokens, { query, types, onlyNotInProduction, onlyLegacy, colorCategory }), sort),
    [tokens, query, types, onlyNotInProduction, onlyLegacy, colorCategory, sort]
  );

  const toggleType = (type: TokenType): void => {
    setTypes(current => (current.includes(type) ? current.filter(t => t !== type) : [...current, type]));
  };

  return (
    <div>
      <div className="token-filters">
        <Input
          type="search"
          label="Søk i tokens"
          icon={Search}
          testId="token-search"
          value={query}
          onChange={(e): void => setQuery(e.target.value)}
        />
        <div className="token-filters__row">
          <fieldset className="token-types">
            <legend>{'Type'}</legend>
            {tokenTypes.map(type => (
              <Checkbox
                key={type}
                label={type === 'core' ? <span className="token-core-label">{getTokenTypeLabel(type)}</span> : getTokenTypeLabel(type)}
                checked={types.includes(type)}
                onChange={(): void => toggleType(type)}
              />
            ))}
          </fieldset>
        </div>
        <div className="token-filters__row">
          <FilterSort
            value={colorCategory}
            resources={{ sortLabel: 'Fargekategori' }}
            onChange={(e): void => setColorCategory(e.target.value as ColorCategory | 'all')}
          >
            <option value="all">{'Alle'}</option>
            {colorCategories.map(category => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </FilterSort>
          <FilterSort value={sort} onChange={(e): void => setSort(e.target.value as TokenSort)}>
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.text}
              </option>
            ))}
          </FilterSort>
        </div>
        <div className="token-filters__row">
          <Checkbox
            label="Vis kun tokens som ikke er i produksjon"
            checked={onlyNotInProduction}
            onChange={(): void => setOnlyNotInProduction(value => !value)}
          />
          <Checkbox
            label="Vis kun tokens som fases ut (legacy)"
            checked={onlyLegacy}
            onChange={(): void => setOnlyLegacy(value => !value)}
          />
          <span className="token-count" aria-live="polite">
            {`${filtered.length} av ${tokens.length} tokens`}
          </span>
        </div>
      </div>
      <p className="token-source">
        {`Produksjonstokens hentet fra helsenorge.no ${productionTokens.scrapedAt}. Kjør «npm run scrape:productiontokens» for å oppdatere.`}
      </p>
      {filtered.map(token => (
        <TokensExample key={token.name} colorName={token.name} color={token.value} type={token.type} inProduction={token.inProduction} />
      ))}
    </div>
  );
}

export default TokensList;
