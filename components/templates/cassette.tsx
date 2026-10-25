/**
 * كاسيت — the 80s on a night drive. Drawn.
 *
 * Template 25 (2026-10-01): synthwave, the loudest picture in the set.
 *
 *   - the page is the outrun horizon: a violet sky with stars, a striped neon
 *     sun sinking behind wireframe mountains, and a glowing grid floor running
 *     toward the viewer for ever (by day the same scene as a pastel vaporwave
 *     dusk);
 *   - the hero is a CASSETTE TAPE: shell, a sunset-striped label carrying the
 *     person's name, two reels turning in the window with tape between them,
 *     an equaliser bouncing beneath — and the portrait stuck on it like a
 *     sticker.
 *
 * SVG and CSS; everything that moves is `transform`.
 */

function hash(n: number) {
  return (n * 2654435761) % 1000
}

const STARS = Array.from({ length: 50 }, (_, i) => ({
  x: Math.round((i * 1440) / 50 + (hash(i * 7 + 3) / 1000) * 28),
  y: Math.round(8 + (hash(i * 13 + 5) / 1000) * 380),
  r: Math.round((0.6 + (hash(i * 3 + 9) / 1000) * 1.2) * 10) / 10,
  tw: i % 4 === 1 ? (i % 3) + 1 : undefined,
}))

/** A mountain range as a filled polygon plus its neon ridge line. */
function Range({ points, className }: { points: string; className: string }) {
  return (
    <g className={className}>
      <polygon points={`${points} 1440,300 0,300`} className="synth-mtn-fill" />
      <polyline points={points} className="synth-mtn-ridge" />
    </g>
  )
}

export function SynthHorizon() {
  return (
    <>
      <span className="synth-sky" />
      <svg className="synth-stars" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
        {STARS.map((s, i) => (
          <circle key={i} className="synth-star" data-twinkle={s.tw} cx={s.x} cy={s.y} r={s.r} />
        ))}
      </svg>
      <span className="synth-sun-glow" />
      <span className="synth-sun" />
      <svg className="synth-mountains" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <Range
          className="synth-mtn-far"
          points="0,210 90,150 160,190 250,110 330,175 420,140 500,200 560,230 880,230 940,190 1010,120 1090,180 1160,95 1250,170 1330,130 1440,190"
        />
        <Range
          className="synth-mtn-near"
          points="0,250 70,215 150,240 240,180 320,235 400,215 470,250 520,268 920,268 980,240 1050,200 1120,245 1200,190 1290,240 1370,215 1440,245"
        />
      </svg>
      <span className="synth-horizon" />
      <div className="synth-floor">
        <span className="synth-grid" />
      </div>
    </>
  )
}

/** Six spokes on a hub — one reel. Coordinates are rounded so the server and
 *  the client draw the same path. */
function Reel({ cx, cy }: { cx: number; cy: number }) {
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3
    return {
      x1: Math.round((cx + Math.cos(a) * 9) * 10) / 10,
      y1: Math.round((cy + Math.sin(a) * 9) * 10) / 10,
      x2: Math.round((cx + Math.cos(a) * 19) * 10) / 10,
      y2: Math.round((cy + Math.sin(a) * 19) * 10) / 10,
    }
  })
  return (
    <g className="tape-reel">
      <circle cx={cx} cy={cy} r="22" className="tape-hub" />
      {spokes.map((s, i) => (
        <line key={i} {...s} className="tape-spoke" />
      ))}
      <circle cx={cx} cy={cy} r="7" className="tape-hub-hole" />
    </g>
  )
}

/** The cassette. viewBox 360x228. `label` is the person's name. */
export function Cassette({ label, side }: { label: string; side: string }) {
  return (
    <svg className="tape-shell-svg" viewBox="0 0 360 228" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="tape-label" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="tape-l1" />
          <stop offset="0.5" className="tape-l2" />
          <stop offset="1" className="tape-l3" />
        </linearGradient>
      </defs>
      {/* Shell */}
      <rect x="4" y="4" width="352" height="220" rx="16" className="tape-shell" />
      {[18, 342].map((x) => [18, 210].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" className="tape-screw" />))}
      {/* Label */}
      <rect x="26" y="20" width="308" height="132" rx="8" fill="url(#tape-label)" className="tape-label" />
      <rect x="26" y="38" width="308" height="5" className="tape-stripe" />
      <rect x="26" y="47" width="308" height="3" className="tape-stripe" />
      <text x="180" y="34" textAnchor="middle" className="tape-side" direction="ltr">
        {side}
      </text>
      <text x="180" y="76" textAnchor="middle" className="tape-name" data-long={label.length > 18 ? '' : undefined}>
        {label}
      </text>
      {/* Window with the two reels and the tape between them */}
      <rect x="86" y="88" width="188" height="52" rx="26" className="tape-window" />
      <rect x="120" y="100" width="120" height="28" className="tape-ribbon" />
      <circle cx="128" cy="114" r="24" className="tape-pack" />
      <circle cx="232" cy="114" r="18" className="tape-pack" />
      <Reel cx={128} cy={114} />
      <Reel cx={232} cy={114} />
      {/* The head opening at the foot */}
      <path d="M92 224 L110 170 L250 170 L268 224 Z" className="tape-foot" />
      {[134, 162, 198, 226].map((x) => (
        <circle key={x} cx={x} cy="196" r="5" className="tape-hole" />
      ))}
    </svg>
  )
}
