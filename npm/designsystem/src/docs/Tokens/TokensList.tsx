import { useEffect, useMemo, useRef, useState } from 'react';

import { createPortal } from 'react-dom';

import productionTokens from './productionTokens.json';
import TokenItem from './TokenItem';
import {
  colorCategories,
  filterTokens,
  getTokenType,
  getTokenTypeLabel,
  isTransparent,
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
import Icon, { IconSize } from '../../components/Icon';
import ArrowUp from '../../components/Icons/ArrowUp';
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
  const [hideNotInProduction, setHideNotInProduction] = useState(false);
  const [hideLegacy, setHideLegacy] = useState(false);
  const [colorCategory, setColorCategory] = useState<ColorCategory | 'all'>('all');
  const [sort, setSort] = useState<TokenSort>('name');
  const [types, setTypes] = useState<TokenType[]>([]);

  const filtered = useMemo(
    () =>
      sortTokens(
        filterTokens(tokens, { query, types, onlyNotInProduction, onlyLegacy, hideNotInProduction, hideLegacy, colorCategory }),
        sort
      ),
    [tokens, query, types, onlyNotInProduction, onlyLegacy, hideNotInProduction, hideLegacy, colorCategory, sort]
  );

  const placeholderRef = useRef<HTMLDivElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [floating, setFloating] = useState<{ left: number; width: number } | null>(null);

  // Normal position at the top; floats (fixed) when the user scrolls up after having scrolled past it
  useEffect(() => {
    const placeholder = placeholderRef.current;
    if (!placeholder) return;
    const initialTop = placeholder.getBoundingClientRect().top;
    let lastTop = initialTop;
    const onScroll = (): void => {
      const rect = placeholder.getBoundingClientRect();
      const filters = placeholder.firstElementChild as HTMLElement;
      if (rect.top + filters.offsetHeight > 0) {
        setFloating(null);
      } else if (rect.top > lastTop) {
        setFloating({ left: rect.left, width: rect.width });
      } else if (rect.top < lastTop) {
        setFloating(null);
      }
      setAtTop(rect.top >= initialTop);
      lastTop = rect.top;
    };
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return (): void => document.removeEventListener('scroll', onScroll, true);
  }, []);

  const solidTokens = filtered.filter(token => !isTransparent(token.value));
  const transparentTokens = filtered.filter(token => isTransparent(token.value));

  const toggleType = (type: TokenType): void => {
    setTypes(current => (current.includes(type) ? current.filter(t => t !== type) : [...current, type]));
  };

  const filterContent = (
    <>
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
          resources={{ sortLabel: 'Concept' }}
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
      <hr className="token-filters__divider" />
      <div className="token-filters__row">
        <Checkbox
          label="Vis kun tokens som ikke er i produksjon ennå"
          checked={onlyNotInProduction}
          onChange={(): void => {
            setOnlyNotInProduction(value => !value);
            setHideNotInProduction(false);
          }}
        />
        <Checkbox
          label="Vis kun tokens som fases ut (legacy)"
          checked={onlyLegacy}
          onChange={(): void => {
            setOnlyLegacy(value => !value);
            setHideLegacy(false);
          }}
        />
      </div>
      <div className="token-filters__row">
        <Checkbox
          label="Skjul tokens som ikke er i produksjon ennå"
          checked={hideNotInProduction}
          onChange={(): void => {
            setHideNotInProduction(value => !value);
            setOnlyNotInProduction(false);
          }}
        />
        <Checkbox
          label="Skjul tokens som fases ut (legacy)"
          checked={hideLegacy}
          onChange={(): void => {
            setHideLegacy(value => !value);
            setOnlyLegacy(false);
          }}
        />
        <span className="token-count" aria-live="polite">
          {`${filtered.length} av ${tokens.length} tokens`}
        </span>
      </div>
      <div className="token-filters__top">
        {!atTop && (
          <button
            type="button"
            className="token-scroll-top"
            aria-label="Til toppen"
            data-testid="token-scroll-top"
            onClick={(): void => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <Icon
              svgIcon={ArrowUp}
              size={IconSize.XXSmall}
              color="var(--color-action-graphics-dark-normal)"
              hoverColor="var(--color-action-graphics-dark-hover)"
            />
          </button>
        )}
      </div>
    </>
  );

  return (
    <div>
      <div ref={placeholderRef}>
        <div className="token-filters">{filterContent}</div>
      </div>
      {floating &&
        createPortal(
          <div className="token-filters token-filters--floating" style={{ left: floating.left, width: floating.width }}>
            {filterContent}
          </div>,
          document.body
        )}
      <p className="token-source">
        {`Produksjonstokens hentet fra helsenorge.no ${productionTokens.scrapedAt}. Kjør «npm run scrape:productiontokens» for å oppdatere.`}
      </p>
      {solidTokens.map(token => (
        <TokenItem key={token.name} colorName={token.name} color={token.value} type={token.type} inProduction={token.inProduction} />
      ))}
      {transparentTokens.length > 0 && (
        <section>
          <h3 className="token-section-title">{`Transparente farger (${transparentTokens.length})`}</h3>
          {transparentTokens.map(token => (
            <TokenItem key={token.name} colorName={token.name} color={token.value} type={token.type} inProduction={token.inProduction} />
          ))}
        </section>
      )}
    </div>
  );
}

export default TokensList;
