'use client'

/**
 * The living index: every template as a tile in its own colours and type, in
 * two rows gliding opposite ways. Used by the gallery opening and the landing
 * page's templates section.
 *
 * Second build, 2026-10-04. The first moved each row with a CSS animation and
 * duplicated the tiles inside an `inert` copy, so half of the visible tiles
 * could not be clicked at all and the rest slid under the pointer until the
 * hover pause snapped them. Now a small driver owns each row's position:
 *   - it glides on its own, pauses while a mouse is over it, and only runs
 *     while on screen;
 *   - the arrows nudge both rows one tile with an eased catch-up;
 *   - a drag scrubs the rows, and a drag that moved more than a few pixels
 *     swallows the click that would otherwise follow it;
 *   - both copies of the tiles are real links (the second is hidden from
 *     assistive tech and the tab order, not from the pointer), so whatever
 *     is under the cursor is clickable.
 * Reduced motion: no gliding; the arrows and drag still work.
 */

import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatNumber, type Lang } from '@/lib/i18n'
import { templateMood, templateName, TEMPLATES, type Template } from '@/lib/templates'
import { cn } from '@/lib/cn'

type Row = {
  track: HTMLDivElement | null
  /** Logical progress along the inline axis, in px, wrapped into [0, half). */
  p: number
  /** Eased movement still owed from an arrow press. */
  pending: number
  dir: 1 | -1
  speed: number
  half: number
}

export function LivingIndex({
  lang,
  label,
  hrefBase,
  className,
  style,
}: {
  lang: Lang
  label: string
  /** `#tpl-` on the gallery itself, `/gallery#tpl-` elsewhere. */
  hrefBase: string
  className?: string
  style?: React.CSSProperties
}) {
  const root = useRef<HTMLElement>(null)
  const tracks = useRef<(HTMLDivElement | null)[]>([])
  const nudge = useRef<(visualPx: number) => void>(() => {})
  const rtl = lang === 'ar'
  const half = Math.ceil(TEMPLATES.length / 2)
  const rows: Template[][] = [TEMPLATES.slice(0, half), TEMPLATES.slice(half)]

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isRtl = getComputedStyle(el).direction === 'rtl'
    const state: Row[] = tracks.current.map((track, i) => ({
      track,
      p: 0,
      pending: 0,
      dir: i === 0 ? 1 : -1,
      speed: i === 0 ? 26 : 21,
      half: 0,
    }))

    const measure = () => {
      for (const r of state) if (r.track) r.half = r.track.scrollWidth / 2
    }
    measure()
    const ro = new ResizeObserver(measure)
    state.forEach((r) => r.track && ro.observe(r.track))

    let hovered = false
    let dragging = false
    let onScreen = true
    let last = performance.now()
    let raf = 0
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)

    const apply = (r: Row) => {
      if (!r.track || !r.half) return
      r.p = ((r.p % r.half) + r.half) % r.half
      r.track.style.transform = `translate3d(${isRtl ? r.p : -r.p}px, 0, 0)`
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const glide =
        !reduce && !hovered && !dragging && onScreen && document.documentElement.dataset.motion !== 'paused'
      for (const r of state) {
        if (glide) r.p += r.speed * r.dir * dt
        if (Math.abs(r.pending) > 0.5) {
          const step = r.pending * Math.min(1, dt * 9)
          r.p += step
          r.pending -= step
        } else if (r.pending) {
          r.p += r.pending
          r.pending = 0
        }
        apply(r)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // Visual px: positive moves the tiles to the RIGHT on screen, whatever
    // the writing direction. translateX = rtl ? p : −p, so the sign follows.
    const shift = (visualPx: number) => {
      for (const r of state) r.pending += isRtl ? visualPx : -visualPx
    }
    nudge.current = shift

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovered = true
    }
    const onLeave = () => (hovered = false)
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)

    // Drag to scrub. A drag of more than a few pixels eats the click after it.
    // Nothing is captured and nothing changes on the tiles until the pointer
    // has actually moved: capturing the pointer, or turning the tiles'
    // pointer-events off, on pointerdown makes the browser aim the click at
    // the container instead of the link, and no tile is clickable at all.
    let startX = 0
    let startP: number[] = []
    let moved = false
    let armed = false
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('.gal-arrow')) return
      armed = true
      moved = false
      startX = e.clientX
      startP = state.map((r) => r.p)
    }
    const onMove = (e: PointerEvent) => {
      if (!armed) return
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) > 6) {
        moved = true
        dragging = true
        el.classList.add('is-dragging')
      }
      if (!moved) return
      state.forEach((r, i) => {
        r.pending = 0
        r.p = startP[i] + (isRtl ? dx : -dx)
      })
    }
    const onUp = () => {
      armed = false
      dragging = false
      el.classList.remove('is-dragging')
    }
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClick, true)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClick, true)
    }
  }, [lang])

  const stepPx = () => {
    const tile = root.current?.querySelector<HTMLElement>('.gtile')
    return tile ? tile.getBoundingClientRect().width + 14 : 234
  }

  const tiles = (row: Template[], offset: number, copy: boolean) =>
    row.map((tpl, i) => (
      <a
        key={tpl.id}
        href={`${hrefBase}${tpl.id}`}
        className="gtile tilt"
        data-template={tpl.id}
        data-tilt
        tabIndex={copy ? -1 : undefined}
        style={{ ['--tilt-max' as string]: 7 }}
      >
        <span className="gtile-n">{formatNumber(offset + i + 1, lang)}</span>
        <span className="gtile-name" style={{ fontFamily: lang === 'ar' ? 'var(--font-display)' : undefined }}>
          {templateName(tpl, lang)}
        </span>
        <span className="gtile-mood">{templateMood(tpl, lang)}</span>
      </a>
    ))

  const arrowLeft = lang === 'ar' ? 'حرّك إلى اليسار' : 'Scroll left'
  const arrowRight = lang === 'ar' ? 'حرّك إلى اليمين' : 'Scroll right'

  return (
    <nav ref={root} aria-label={label} className={cn('gal-index', className)} style={style}>
      <div className="gal-marquee">
        {rows.map((row, r) => {
          const offset = r === 0 ? 0 : half
          return (
            <div key={r} className="gal-row">
              <div
                className="li-track"
                ref={(n) => {
                  tracks.current[r] = n
                }}
              >
                {tiles(row, offset, false)}
                {/* The second copy makes the loop seamless. Hidden from readers
                    and the tab order, but it IS clickable. */}
                <span className="gal-dup" aria-hidden="true">
                  {tiles(row, offset, true)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
      {/* The arrows sit on physical sides; their placement swaps with the
          direction so the left one is always at the left. */}
      <button
        type="button"
        className={cn('gal-arrow', rtl ? 'gal-arrow-end' : 'gal-arrow-start')}
        aria-label={arrowLeft}
        onClick={() => nudge.current(stepPx())}
      >
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={cn('gal-arrow', rtl ? 'gal-arrow-start' : 'gal-arrow-end')}
        aria-label={arrowRight}
        onClick={() => nudge.current(-stepPx())}
      >
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </nav>
  )
}
