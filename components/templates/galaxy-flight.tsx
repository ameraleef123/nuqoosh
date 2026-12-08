'use client'

import { useEffect, useRef } from 'react'

/** Foreground stars in perspective. Camera travel accelerates on acquisition,
 * then settles into a slow drift while the telescope holds its target. */
export function GalaxyFlight({ paused }: { paused: boolean }) {
  const surface = useRef<HTMLCanvasElement>(null)
  const thrust = useRef(1)


  useEffect(() => {
    const canvas = surface.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || paused) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    let last = 0
    let width = 0
    let height = 0
    let aimX = 0
    let aimY = 0
    let panX = 0
    let panY = 0
    const stage = canvas.parentElement!
    const stars = Array.from({ length: 240 }, () => ({
      x: Math.random() * 2 - 1, y: Math.random() * 2 - 1,
      depth: .08 + Math.random() * 1.92, warm: Math.random() < .23,
    }))
    function draw(now: number) {
      const dt = last ? Math.min((now - last) / 1000, .05) : 0
      last = now
      const burst = thrust.current
      thrust.current *= Math.exp(-dt * 1.8)
      const speed = .045 + burst * 1.45
      panX += (aimX - panX) * (1 - Math.exp(-dt * 4))
      panY += (aimY - panY) * (1 - Math.exp(-dt * 4))
      context!.clearRect(0, 0, width, height)
      for (const star of stars) {
        star.depth -= dt * speed
        if (star.depth < .06) star.depth += 1.94
        const z = star.depth
        const x = star.x * width * .78 + panX * 18
        const y = star.y * height * .78 + panY * 14
        const px = width / 2 + x / z
        const py = height / 2 + y / z
        if (px < -8 || px > width + 8 || py < -8 || py > height + 8) continue
        const tail = z + .006 + burst * .115
        context!.globalAlpha = Math.min(.85, .55 / z)
        context!.strokeStyle = star.warm ? '#ffce9e' : '#afdcff'
        context!.lineWidth = Math.min(2.4, .95 / z)
        context!.beginPath()
        context!.moveTo(width / 2 + x / tail, height / 2 + y / tail)
        context!.lineTo(px, py)
        context!.stroke()
      }
      frame = requestAnimationFrame(draw)
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(draw)
      else if (motion.matches) context!.clearRect(0, 0, width, height)
    }
    function resize() {
      width = canvas!.clientWidth
      height = canvas!.clientHeight
      const ratio = Math.min(devicePixelRatio, 1.5)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      context!.lineCap = 'round'
    }
    function point(event: PointerEvent) {
      const rect = stage.getBoundingClientRect()
      aimX = (event.clientX - rect.left) / rect.width - .5
      aimY = (event.clientY - rect.top) / rect.height - .5
    }
    function center() { aimX = 0; aimY = 0 }
    const bounds = new ResizeObserver(resize)
    bounds.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(canvas)
    stage.addEventListener('pointermove', point)
    stage.addEventListener('pointerleave', center)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      bounds.disconnect()
      observer.disconnect()
      stage.removeEventListener('pointermove', point)
      stage.removeEventListener('pointerleave', center)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [paused])

  return <canvas ref={surface} className="galaxy-flight" aria-hidden="true" />
}
