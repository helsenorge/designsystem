import { getTokenTypeLabel, isColorValue, type TokenType } from './tokenUtils';
import Icon from '../../components/Icon';
import AlertSignFill from '../../components/Icons/AlertSignFill';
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
  let borderColor = 'transparent';
  if (props.color === '#ffffff' || props.color === '#fff') {
    borderColor = '#EAE7E7';
  }
  return (
    <div className={`token-container${props.type === 'legacy' ? ' token-container--legacy' : ''}`}>
      <div>
        <div className="token-circle" style={{ backgroundColor: props.color, borderColor: borderColor }}></div>
      </div>
      <span className="token-text">{props.colorName}</span>
      {props.type === 'legacy' && (
        <span className="token-warning token-warning--legacy">
          <Icon svgIcon={AlertSignFill} size={IconSize.XXSmall} color={palette.cherry700} ariaLabel="Legacy" />
          {'Tokenet fases ut'}
        </span>
      )}
      {props.inProduction === false && props.type !== 'legacy' && (
        <span className="token-warning">
          <Icon svgIcon={AlertSignFill} size={IconSize.XXSmall} color={palette.banana700} ariaLabel="Ikke i produksjon ennå" />
          {'Ikke i produksjon ennå – ikke bruk'}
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
