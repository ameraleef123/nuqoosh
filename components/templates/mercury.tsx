/**
 * زِئبق — liquid metal. Drawn.
 *
 * Template 24 (2026-10-01), chosen to look like nothing else in the set: no
 * place, no weather, just a material — mercury, the metal that is a liquid.
 *
 *   - the page is a studio: soft overhead light on a pale steel ground (dark:
 *     graphite), with chrome droplets drifting slowly through it, each one a
 *     sphere of reflected light with an oil-slick film of colour across it;
 *   - the hero is a LIVING DROP: one SVG body of chrome under a goo filter,
 *     with smaller drops orbiting it that swell outward, pinch off, and fall
 *     back in, so the surface merges and splits like real mercury. The
 *     portrait sits in its centre behind a ring of iridescence.
 *
 * Everything that moves is `transform`; the goo filter runs on the hero only,
 * which is one small region (≈ 24rem square).
 */

/** Chrome droplets across the page: inset as % of the viewport, size in vmin. */
const DROPS = [
  { x: 6, y: 14, s: 13, d: 1 },
  { x: 80, y: 8, s: 8, d: 2 },
  { x: 88, y: 46, s: 17, d: 3 },
  { x: 14, y: 62, s: 9, d: 4 },
  { x: 58, y: 82, s: 12, d: 5 },
  { x: 38, y: 30, s: 4, d: 2 },
  { x: 70, y: 64, s: 3.5, d: 4 },
  { x: 26, y: 88, s: 5, d: 1 },
  { x: 94, y: 88, s: 4, d: 3 },
  { x: 48, y: 6, s: 3, d: 5 },
]

export function MercuryStudio() {
  return (
    <>
      <span className="merc-light" />
      {DROPS.map((d, i) => (
        <span
          key={i}
          className="merc-drop"
          data-drift={d.d}
          style={{
            insetInlineStart: `${d.x}%`,
            insetBlockStart: `${d.y}%`,
            inlineSize: `${d.s}vmin`,
            blockSize: `${d.s}vmin`,
          }}
        />
      ))}
    </>
  )
}

/* Satellites around the main body: angle (deg), radius of the drop, cycle. */
const SATELLITES = [
  { a: 0, r: 34, c: 1 },
  { a: 70, r: 22, c: 2 },
  { a: 140, r: 30, c: 3 },
  { a: 215, r: 18, c: 4 },
  { a: 285, r: 26, c: 5 },
]

/** The living drop. viewBox 400x400, centre (200,200). */
export function LiquidDrop() {
  return (
    <svg className="merc-body" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <filter id="merc-goo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
        </filter>
        <linearGradient id="merc-chrome" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" className="merc-c1" />
          <stop offset="0.28" className="merc-c2" />
          <stop offset="0.5" className="merc-c3" />
          <stop offset="0.56" className="merc-c4" />
          <stop offset="0.8" className="merc-c2" />
          <stop offset="1" className="merc-c5" />
        </linearGradient>
        <radialGradient id="merc-spec" cx="0.32" cy="0.26" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g filter="url(#merc-goo)" fill="url(#merc-chrome)">
        <circle className="merc-core" cx="200" cy="200" r="124" />
        {SATELLITES.map((s, i) => (
          // The start angle is an SVG attribute on the outer group, so the CSS
          // animation on the inner one (which would override an inline
          // transform) only adds the turn.
          <g key={i} transform={`rotate(${s.a} 200 200)`}>
            <g className="merc-orbit" data-cycle={s.c}>
              <circle className="merc-sat" data-cycle={s.c} cx="200" cy="200" r={s.r} />
            </g>
          </g>
        ))}
      </g>
      {/* The studio light caught on the surface — above the goo so it stays a
          crisp highlight rather than melting into the body. */}
      <ellipse cx="200" cy="200" rx="124" ry="124" fill="url(#merc-spec)" className="merc-spec" />
    </svg>
  )
}
