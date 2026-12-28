const PHRASES = [
  'still building',
  'learning in public',
  'AI engineering student',
  'based in Bekasi',
  'from zero, always',
  'always exploring',
] as const;

// Enough repeats to keep a single half wider than the widest common viewport,
// so the -50% loop never exposes a gap between cycles.
const GROUP_ITEMS = [
  ...PHRASES,
  ...PHRASES,
  ...PHRASES,
  ...PHRASES,
  ...PHRASES,
];

export function TopMarquee() {
  return (
    <div className="top-marquee">
      <p className="sr-only">
        Still building, learning in public, AI engineering student based in Bekasi.
      </p>
      <div className="top-marquee__track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="top-marquee__group" key={copy}>
            {GROUP_ITEMS.map((phrase, index) => (
              <span className="top-marquee__item" key={`${copy}-${index}-${phrase}`}>
                {phrase}
                <span className="top-marquee__mark">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
