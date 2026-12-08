'use client'

/**
 * The React side of cards-scene.ts. Decides whether 3D runs at all (≥768px,
 * WebGL, no reduced motion) and when to load it (the tunnel after the page
 * goes idle, the ring when it nears the screen), then hands the scene the 25
 * cards in the current language. Renders nothing when 3D does not run, so
 * the page underneath stands as it was.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { formatNumber, type Lang } from '@/lib/i18n'
import { templateMood, templateName, TEMPLATES } from '@/lib/templates'
import type { CardsScene } from './cards-scene'

function webgl() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function Cards3D({
  layout,
  lang,
  className,
  onPick,
  label,
  hint,
  focusSelector,
}: {
  /** Shown under the ring once 3D is running. */
  hint?: string
  /** The tunnel converges behind this element's centre (wide screens). */
  focusSelector?: string
  layout: 'tunnel' | 'ring'
  lang: Lang
  className?: string
  onPick?: (id: string) => void
  /** For the ring, which is interactive: what a screen reader hears. */
  label?: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<CardsScene | null>(null)
  const pick = useRef(onPick)
  pick.current = onPick
  const [on, setOn] = useState(false)
  const [ringAvailable, setRingAvailable] = useState(false)

  const cards = useMemo(
    () =>
      TEMPLATES.map((t, i) => ({
        id: t.id,
        n: formatNumber(i + 1, lang),
        name: templateName(t, lang),
        mood: templateMood(t, lang),
      })),
    [lang]
  )

  // Gate, then load at the right moment.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(min-width: 768px)').matches) return
    if (!webgl()) return
    if (layout === 'tunnel') {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback
      const id = ric ? ric(() => setOn(true), { timeout: 2000 }) : window.setTimeout(() => setOn(true), 900)
      return () => {
        const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback
        if (ric && cic) cic(id)
        else window.clearTimeout(id)
      }
    }
    setRingAvailable(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true)
          io.disconnect()
        }
      },
      { rootMargin: '300px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [layout])

  useEffect(() => {
    if (!on || !canvas.current) return
    let dead = false
    import('./cards-scene').then(({ createCardsScene }) => {
      if (dead || !canvas.current) return
      scene.current = createCardsScene(canvas.current, {
        layout,
        cards,
        rtl: lang === 'ar',
        onPick: (id) => pick.current?.(id),
        focusX: () => {
          const host = wrap.current
          const el = focusSelector ? document.querySelector(focusSelector) : null
          if (!host || !el || window.innerWidth < 1024) return null
          const h = host.getBoundingClientRect()
          const r = el.getBoundingClientRect()
          return r.left + r.width / 2 - h.left
        },
      })
    })
    return () => {
      dead = true
      scene.current?.dispose()
      scene.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focusSelector is static
  }, [on, layout, cards, lang])

  return (
    <div ref={wrap} className={className} data-on={on ? '' : undefined} data-ring-available={layout === 'ring' && ringAvailable ? '' : undefined} aria-hidden={layout === 'tunnel' ? true : undefined}>
      {on ? (
        <canvas
          ref={canvas}
          className="cards3d-canvas"
          role={layout === 'ring' ? 'img' : undefined}
          aria-label={layout === 'ring' ? label : undefined}
        />
      ) : null}
      {on && hint ? <p className="cards3d-hint">{hint}</p> : null}
    </div>
  )
}
