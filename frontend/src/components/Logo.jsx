import troveSymbol from './trove_symbol.svg';

export function TroveSymbol({ size = 20, className = '' }) {
  return (
    <img
      className={`trove-symbol ${className}`.trim()}
      width={size}
      height={size}
      src={troveSymbol}
      alt=""
      aria-hidden="true"
      focusable="false"
    />
  );
}

export function Wordmark({ size = 18 }) {
  return (
    <span className="wordmark">
      <TroveSymbol size={size} />
      <span>trove</span>
    </span>
  );
}
