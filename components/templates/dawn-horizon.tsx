/**
 * فجر — the horizon, and the whole hero is the scene. Drawn.
 *
 * The second hero split the card in two: a band of sky on top and a plain
 * panel of text under it. The owner did not want halves. Now the horizon
 * fills the card edge to edge: sky above, the sun's rays fanning from the
 * horizon line at the END side, a treeline of pines along the foot with
 * mist lying under them — and the writing stands in the sky at the START side
 * while the portrait rises on the horizon where the sun would be.
 *
 * The SVG is stretched to the card (`preserveAspectRatio="none"`) so the
 * horizon sits at a fixed 71% of the card's height and the portrait can be
 * placed on it in percentages. In RTL the drawing is mirrored so the sun
 * stays at inline-end. Rays turn on transform, mist breathes on opacity.
 */

const W = 1200
const H = 420
export const HORIZON = 300 // 71.4% of H — the CSS places the portrait here
export const SUN_X = 880 // 73.3% of W — inline-end, mirrored in RTL

function ridge(base: number, pts: readonly (readonly [number, number])[]) {
  return `M-20 ${H} L-20 ${base} ${pts.map(([x, y]) => `L ${x} ${y}`).join(' ')} L ${W + 20} ${base} L ${W + 20} ${H} Z`
}

export function DawnHorizon() {
  return (
    <svg className="dawn-horizon" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="dawn-glow" cx={SUN_X / W} cy={HORIZON / H} r="0.62">
          <stop offset="0" className="dawn-glow-a" />
          <stop offset="0.45" className="dawn-glow-b" />
          <stop offset="1" className="dawn-glow-c" />
        </radialGradient>
        <linearGradient id="dawn-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="dawn-mist-a" />
          <stop offset="1" className="dawn-mist-b" />
        </linearGradient>
      </defs>

      {/* The sun's glow under the horizon, and its rays fanning up from it.
          Coordinates are rounded: server and browser trig differ in the last
          digit, and a path that differs by a digit is a hydration mismatch. */}
      <rect className="dawn-glow-band" x="0" y="0" width={W} height={HORIZON} fill="url(#dawn-glow)" />
      <g className="dawn-rays" style={{ transformOrigin: `${SUN_X}px ${HORIZON}px` }}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = -90 + (i - 6.5) * 13
          const ex = Math.round(SUN_X + Math.cos((a * Math.PI) / 180) * 1400)
          const ey = Math.round(HORIZON + Math.sin((a * Math.PI) / 180) * 1400)
          return <path key={i} className="dawn-ray" d={`M${SUN_X} ${HORIZON} L ${ex - 48} ${ey} L ${ex + 48} ${ey} Z`} />
        })}
      </g>

      {/* The ground the trees stand on, and the mist lying over it. The hills
          that were here were replaced by a treeline of Lottie pines (the owner
          asked for trees), placed by the renderer along the card's foot. */}
      <rect className="dawn-mist-band" x="0" y={HORIZON - 34} width={W} height="80" fill="url(#dawn-mist)" />
      <path className="dawn-ground" d={`M-20 ${H} L-20 ${HORIZON + 10} C 200 ${HORIZON + 2}, 400 ${HORIZON + 14}, 600 ${HORIZON + 6} C 800 ${HORIZON - 2}, 1000 ${HORIZON + 12}, ${W + 20} ${HORIZON + 4} L ${W + 20} ${H} Z`} />
    </svg>
  )
}
