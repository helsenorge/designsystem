import { useEffect, useState } from 'react';

import { getTokenTypeLabel, isColorValue, type TokenType } from './tokenUtils';
import Icon from '../../components/Icon';
import AlertSignFill from '../../components/Icons/AlertSignFill';
import Check from '../../components/Icons/Check';
import Copy from '../../components/Icons/Copy';
import { IconSize } from '../../constants';
import { palette } from '../../theme/palette';
import './styles.scss';

interface TokensExampleProps {
  colorName?: string;
  color?: string;
  type?: TokenType;
  inProduction?: boolean;
}

function TokensExample(props: TokensExampleProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1500);
    return (): void => clearTimeout(timeout);
  }, [copied]);

  const copyName = async (): Promise<void> => {
    if (!props.colorName) return;
    await navigator.clipboard.writeText(props.colorName);
    setCopied(true);
  };

  let borderColor = 'transparent';
  if (props.color === '#ffffff' || props.color === '#fff') {
    borderColor = '#EAE7E7';
  }
  return (
    <div
      className={`token-container${props.type === 'legacy' ? ' token-container--legacy' : ''}${props.inProduction === false ? ' token-container--not-in-production' : ''}`}
    >
      <div>
        <div className="token-circle" style={{ backgroundColor: props.color, borderColor: borderColor }}></div>
      </div>
      <span className="token-text">{props.colorName}</span>
      {props.colorName && (
        <button
          type="button"
          className="token-copy"
          aria-label={copied ? `Kopiert ${props.colorName}` : `Kopier ${props.colorName}`}
          title={copied ? 'Kopiert!' : 'Kopier tokennavn'}
          onClick={copyName}
        >
          <Icon svgIcon={copied ? Check : Copy} size={IconSize.XXSmall} color={copied ? palette.kiwi700 : palette.neutral700} />
        </button>
      )}
      {props.type === 'legacy' && (
        <span className="token-warning token-warning--legacy">
          <Icon svgIcon={AlertSignFill} size={IconSize.XXSmall} color={palette.banana700} ariaLabel="Legacy" />
          {'Tokenet fases ut'}
        </span>
      )}
      {props.type === 'core' && <span className="token-core-hint">{'Bruk semantisk token først'}</span>}
      {props.inProduction === false && props.type !== 'legacy' && (
        <span className="token-warning">
          <Icon svgIcon={AlertSignFill} size={IconSize.XXSmall} color={palette.cherry700} ariaLabel="Ikke i produksjon" />
          {'Ikke i produksjon'}
        </span>
      )}
      {props.color && isColorValue(props.color) && <span className="token-value">{props.color}</span>}
      {props.type && (
        <span className={`token-type${props.type === 'legacy' ? ' token-type--legacy' : ''}`}>{getTokenTypeLabel(props.type)}</span>
      )}
    </div>
  );
}

export default TokensExample;
