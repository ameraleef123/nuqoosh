/**
 * إيمان — light in the heart. Drawn.
 *
 * The first build was a mosque; the owner wanted faith as something of the
 * SOUL and the HEART, not of buildings (2026-10-01). So there is no place
 * here at all, only light:
 *
 *   - the page is a quiet dark (a pearl dusk by day) with veils of soft light
 *     drifting through it, a faint column of light rising from the centre, and
 *     motes of light rising slowly from the foot of the screen toward it —
 *     the way a prayer is said to rise;
 *   - the hero is a HEART OF LIGHT: a core that beats (two pulses, then rest,
 *     the rhythm of a heart), rings of light opening from it on each beat,
 *     fine rays turning slowly around it, and motes drifting up into it. The
 *     portrait sits at its centre — the light is the person's own.
 *
 * SVG and CSS; everything moves on transform or opacity.
 */

function hash(n: number) {
  return (n * 2654435761) % 1000
}

const MOTES = Array.from({ length: 30 }, (_, i) => ({
  x: Math.round((2 + (i * 96) / 30 + (hash(i * 7 + 1) / 1000) * 3) * 10) / 10,
  size: 2 + (hash(i * 3 + 2) % 4),
  cycle: (i % 5) + 1,
  // Each its own delay, or the motes of one cycle climb as a row.
  delay: -(hash(i * 17 + 6) % 330) / 10,
}))

/* ── The heavens ──────────────────────────────────────────────────────────
   The owner sent a picture (2026-10-04): dark clouds banked on every side, a
   gap where light breaks through, rays fanning down out of it, gold dust in
   the air. Drawn rather than pasted, so it is sharp at any size and ours:

   - CLOUDS are noise lit as a surface. feTurbulence gives a density field;
     its alpha, used as a height map under feDiffuseLighting with a point
     light at the sun, shades every billow — gold where it faces the light,
     the cloud's own shadow colour where it turns away. A radial mask opens
     the gap around the sun. Two banks at different scales drift apart.
   - The SUN is a white-gold core inside a wide glow that breathes.
   - RAYS fan down and to the side from the sun, three sets that brighten
     and fade out of step, each set its own layer so only opacity moves.
   - GOLD DUST twinkles around the gap; motes rise through the whole page.

   Every layer shares one 1440x900 viewBox sliced to the screen, so the sun,
   the gap, the light source and the rays stay registered at any aspect.
   Filters are static and the layers only translate or fade, so the costly
   paint happens once. Theme colours reach the filters through CSS
   (flood-color / lighting-color are properties), so one drawing serves day
   and night.
   ────────────────────────────────────────────────────────────────────────── */

const SUN = { x: 1010, y: 175 }

/** Ray sets: [angle in degrees from +x, half-width in degrees, length]. */
const RAYS: [number, number, number][][] = [
  [[118, 1.6, 1050], [131, 0.8, 980], [146, 2.2, 1100], [163, 1.0, 900], [104, 0.7, 950]],
  [[124, 1.0, 1000], [139, 1.8, 1080], [155, 0.6, 920], [171, 1.4, 820], [97, 1.2, 900]],
  [[112, 0.9, 1000], [135, 0.5, 1100], [150, 1.3, 1020], [182, 0.9, 760], [88, 0.8, 760]],
]

function rayPoints([deg, half, len]: [number, number, number]) {
  const p = (d: number) => {
    const r = (d * Math.PI) / 180
    return `${Math.round(SUN.x + Math.cos(r) * len)},${Math.round(SUN.y + Math.sin(r) * len)}`
  }
  return `${SUN.x},${SUN.y} ${p(deg - half)} ${p(deg + half)}`
}

/** Gold dust: clustered on a ring around the gap, thinning outward. */
const DUST = Array.from({ length: 110 }, (_, i) => {
  const a = (hash(i * 7 + 11) / 1000) * Math.PI * 2
  const ring = 120 + (hash(i * 13 + 3) / 1000) ** 0.6 * 520
  return {
    x: Math.round(SUN.x + Math.cos(a) * ring * 1.25),
    y: Math.round(SUN.y + Math.sin(a) * ring * 0.8),
    r: Math.round((0.6 + (hash(i * 3 + 5) / 1000) * 1.9) * 10) / 10,
    tw: (i % 4) + 1,
  }
}).filter((d) => d.x > -20 && d.x < 1460 && d.y > -20 && d.y < 920)

function CloudBank({
  id,
  freq,
  octaves,
  seed,
  scale,
  gapR,
  className,
  thinTop = false,
}: {
  thinTop?: boolean
  id: string
  freq: string
  octaves: number
  seed: number
  scale: number
  gapR: number
  className: string
}) {
  return (
    <svg className={`hv-layer ${className}`} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}-f`} x="0" y="0" width="1440" height="900" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={octaves} seed={seed} result="n" />
          {/* Density: the red channel, pushed hard so clouds are masses with
              sky between them rather than an even haze. */}
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.5" result="d" />
          {/* Blurred before lighting, so billows read round, not rocky. */}
          <feGaussianBlur in="d" stdDeviation="3.2" result="ds" />
          {/* Body: soft diffuse light. Rim: a specular glint only where a
              billow faces the sun — the gold edges in the owner's picture. */}
          <feDiffuseLighting in="ds" surfaceScale={scale} diffuseConstant="0.8" className="hv-lit" result="dif">
            <fePointLight x={SUN.x} y={SUN.y} z="300" />
          </feDiffuseLighting>
          <feSpecularLighting in="ds" surfaceScale={scale} specularConstant="1.2" specularExponent="16" className="hv-spec" result="spec">
            <fePointLight x={SUN.x} y={SUN.y} z="300" />
          </feSpecularLighting>
          <feFlood className="hv-shade" result="base" />
          <feComposite in="dif" in2="base" operator="arithmetic" k1="0" k2="0.42" k3="1" k4="0" result="body" />
          <feComposite in="spec" in2="body" operator="arithmetic" k1="0" k2="0.95" k3="1" k4="0" result="col" />
          <feComposite in="col" in2="ds" operator="in" />
        </filter>
        <radialGradient id={`${id}-gap`} cx={SUN.x} cy={SUN.y} r={gapR} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.22" stopColor="#000" />
          <stop offset="0.75" stopColor="#fff" />
        </radialGradient>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
          <rect width="1440" height="900" fill={`url(#${id}-gap)`} />
          {thinTop ? <rect width="1440" height="900" fill={`url(#${id}-top)`} /> : null}
        </mask>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" filter={`url(#${id}-f)`} mask={`url(#${id}-m)`} />
    </svg>
  )
}

export function SoulSky() {
  return (
    <>
      <span className="hv-sky" />
      <svg className="hv-layer hv-sun" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="hv-sun-g" cx={SUN.x} cy={SUN.y} r="520" gradientUnits="userSpaceOnUse">
            <stop offset="0" className="hv-sun-0" />
            <stop offset="0.08" className="hv-sun-1" />
            <stop offset="0.35" className="hv-sun-2" />
            <stop offset="1" className="hv-sun-3" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#hv-sun-g)" />
      </svg>
      <CloudBank id="hv-far" className="hv-far" freq="0.0026 0.0036" octaves={4} seed={11} scale={14} gapR={560} />
      {RAYS.map((set, n) => (
        <svg key={n} className="hv-layer hv-rays" data-set={n + 1} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`hv-ray-g${n}`} cx={SUN.x} cy={SUN.y} r="1100" gradientUnits="userSpaceOnUse">
              <stop offset="0" className="hv-ray-0" />
              <stop offset="0.55" className="hv-ray-1" />
              <stop offset="1" className="hv-ray-2" />
            </radialGradient>
            <filter id={`hv-ray-b${n}`} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
          <g fill={`url(#hv-ray-g${n})`} filter={`url(#hv-ray-b${n})`}>
            {set.map((r, i) => (
              <polygon key={i} points={rayPoints(r)} />
            ))}
          </g>
        </svg>
      ))}
      <CloudBank id="hv-near" className="hv-near" freq="0.0034 0.0048" octaves={4} seed={4} scale={18} gapR={760} thinTop />
      <svg className="hv-layer hv-dust" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        {DUST.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} data-tw={d.tw} />
        ))}
      </svg>
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="soul-mote"
          data-cycle={m.cycle}
          style={{ insetInlineStart: `${m.x}%`, inlineSize: m.size, blockSize: m.size, animationDelay: `${m.delay}s` }}
        />
      ))}
    </>
  )
}

/** The heart of light: rays and a core in one SVG; the rings and motes are
 *  CSS siblings so they can scale freely. viewBox 400x400, centre (200,200). */
export function RadiantHeart() {
  const rays = Array.from({ length: 36 }, (_, i) => {
    const a = (i * Math.PI * 2) / 36
    const r0 = 74 + (i % 2) * 10
    const r1 = 150 + (hash(i * 11 + 4) / 1000) * 46
    return {
      x0: Math.round(200 + Math.cos(a) * r0),
      y0: Math.round(200 + Math.sin(a) * r0),
      x1: Math.round(200 + Math.cos(a) * r1),
      y1: Math.round(200 + Math.sin(a) * r1),
      w: i % 3 === 0 ? 1.6 : 0.8,
    }
  })
  return (
    <svg className="heart-light" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="heart-core">
          <stop offset="0" className="heart-core-a" />
          <stop offset="0.35" className="heart-core-b" />
          <stop offset="1" className="heart-core-c" />
        </radialGradient>
      </defs>
      <g className="heart-rays">
        {rays.map((r, i) => (
          <line key={i} x1={r.x0} y1={r.y0} x2={r.x1} y2={r.y1} strokeWidth={r.w} />
        ))}
      </g>
      <circle className="heart-core" cx="200" cy="200" r="190" fill="url(#heart-core)" />
    </svg>
  )
}
