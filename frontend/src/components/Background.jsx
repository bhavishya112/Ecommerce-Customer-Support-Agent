// Layer 1 cream base (CSS body), layer 2 atmospheric glows, layer 3 grain.
export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="glow glow-lavender" />
      <div className="glow glow-peach" />
      <div className="glow glow-gold" />
      <div className="grain" />
    </div>
  );
}
