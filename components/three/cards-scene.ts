/**
 * The template cards in 3D (2026-10-04, owner: «make this 3d» for the landing
 * page and the gallery). One Three.js scene, two layouts:
 *   - 'tunnel'  (landing hero background): the 25 cards fly toward the viewer
 *               down a tunnel; the pointer parallaxes the camera, scrolling
 *               speeds the flight. Decorative, no picking.
 *   - 'ring'    (gallery opening): the 25 cards on a turning ring; drag to
 *               spin, hover brings a card forward, click picks it.
 * Each card's face is painted on a 2D canvas from that template's OWN tokens
 * and display face (a probe element carries data-template), so the colours
 * are exactly the template's and follow the theme. Patterns from the
 * web3d-integration-patterns skill: the scene owns WebGL only, the page talks
 * to it through callbacks; render only while visible; pixel ratio ≤ 2;
 * everything disposed on teardown. Loaded on demand (never first paint).
 */

import {
  CanvasTexture,
  Color,
  DoubleSide,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  SRGBColorSpace,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three'

export type CardInfo = { id: string; n: string; name: string; mood: string }
export type CardsScene = { refresh: () => void; dispose: () => void }

const TEX_W = 640
const TEX_H = 400

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Paint one card face from a template's own tokens. */
function paintCard(card: CardInfo, host: HTMLElement, rtl: boolean): HTMLCanvasElement {
  const probe = document.createElement('div')
  probe.setAttribute('data-template', card.id)
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'
  const face = document.createElement('span')
  face.style.fontFamily = 'var(--font-display)'
  probe.appendChild(face)
  host.appendChild(probe)
  const read = (name: string, fb: string) => {
    face.style.color = `var(${name}, ${fb})`
    return getComputedStyle(face).color
  }
  const bg = read('--nq-background', '#ffffff')
  const fg = read('--nq-foreground', '#111111')
  const muted = read('--nq-muted-foreground', '#555555')
  const accent = read('--nq-accent', '#6a3fb5')
  const hi = read('--nq-highlight', '#ffd9a0')
  // The template's display face, resolved (font-display is set per template).
  const display = getComputedStyle(face).fontFamily || 'system-ui'
  probe.remove()

  const c = document.createElement('canvas')
  c.width = TEX_W
  c.height = TEX_H
  const ctx = c.getContext('2d')!
  rounded(ctx, 4, 4, TEX_W - 8, TEX_H - 8, 44)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  // accent wash from the top corner, highlight from the bottom corner
  const g1 = ctx.createRadialGradient(rtl ? 80 : TEX_W - 80, 40, 10, rtl ? 80 : TEX_W - 80, 40, 420)
  g1.addColorStop(0, accent)
  g1.addColorStop(1, 'transparent')
  ctx.globalAlpha = 0.45
  ctx.fillStyle = g1
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  const g2 = ctx.createRadialGradient(rtl ? TEX_W - 60 : 60, TEX_H - 30, 10, rtl ? TEX_W - 60 : 60, TEX_H - 30, 380)
  g2.addColorStop(0, hi)
  g2.addColorStop(1, 'transparent')
  ctx.globalAlpha = 0.5
  ctx.fillStyle = g2
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  ctx.globalAlpha = 1
  // the accent disc in the corner, as on the gallery tiles
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(rtl ? 70 : TEX_W - 70, 70, 54, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  // border
  rounded(ctx, 4, 4, TEX_W - 8, TEX_H - 8, 44)
  ctx.lineWidth = 4
  ctx.strokeStyle = accent
  ctx.globalAlpha = 0.5
  ctx.stroke()
  ctx.globalAlpha = 1

  // text
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = rtl ? 'right' : 'left'
  const x = rtl ? TEX_W - 52 : 52
  ctx.fillStyle = accent
  ctx.font = `700 30px ${display}`
  ctx.fillText(card.n, x, 112)
  ctx.fillStyle = fg
  let size = 92
  ctx.font = `800 ${size}px ${display}`
  while (ctx.measureText(card.name).width > TEX_W - 110 && size > 48) {
    size -= 4
    ctx.font = `800 ${size}px ${display}`
  }
  ctx.fillText(card.name, x, 230)
  ctx.fillStyle = muted
  ctx.font = `500 28px ${display}`
  // mood on up to two lines
  const words = card.mood.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > TEX_W - 110 && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  lines.slice(0, 2).forEach((l, k) => ctx.fillText(l, x, 300 + k * 40))
  return c
}

export function createCardsScene(
  canvas: HTMLCanvasElement,
  opts: {
    layout: 'tunnel' | 'ring'
    cards: CardInfo[]
    rtl: boolean
    onPick?: (id: string) => void
    /** Screen x (px, from the host's left) where the tunnel should converge. */
    focusX?: () => number | null
  }
): CardsScene {
  const host = canvas.parentElement as HTMLElement
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = SRGBColorSpace

  const scene = new Scene()
  const camera = new PerspectiveCamera(opts.layout === 'ring' ? 34 : 55, 1, 0.1, 120)
  const geo = new PlaneGeometry(1.6, 1)
  const group = new Group()
  scene.add(group)

  type Item = { mesh: Mesh; mat: MeshBasicMaterial; back?: Mesh; id: string; base: number; r?: number; z?: number; speed?: number; hover: number }
  const items: Item[] = []

  // Textures are painted after the fonts settle, and again on theme change.
  const textures: CanvasTexture[] = []
  const paintAll = () => {
    textures.forEach((t) => t.dispose())
    textures.length = 0
    items.forEach((it, i) => {
      const card = opts.cards[i % opts.cards.length]
      const tex = new CanvasTexture(paintCard(card, host, opts.rtl))
      tex.colorSpace = SRGBColorSpace
      tex.anisotropy = 4
      textures.push(tex)
      it.mat.map = tex
      it.mat.needsUpdate = true
      if (it.back) {
        const bm = it.back.material as MeshBasicMaterial
        bm.map = tex
        bm.needsUpdate = true
      }
    })
  }

  if (opts.layout === 'ring') {
    const n = opts.cards.length
    const R = (n * 1.85) / (Math.PI * 2)
    opts.cards.forEach((c, i) => {
      const a = (i / n) * Math.PI * 2
      const mat = new MeshBasicMaterial({ transparent: true })
      const mesh = new Mesh(geo, mat)
      mesh.position.set(Math.sin(a) * R, 0, Math.cos(a) * R)
      mesh.rotation.y = a
      mesh.userData.id = c.id
      // The far side of the ring shows each card's own face, turned so its
      // text reads correctly from inside the ring (not a mirrored back).
      const backMat = new MeshBasicMaterial({ transparent: true, side: DoubleSide })
      const back = new Mesh(geo, backMat)
      back.rotation.y = a + Math.PI
      group.add(mesh, back)
      items.push({ mesh, mat, back, id: c.id, base: a, hover: 0 })
    })
    group.rotation.x = 0.1
    camera.position.set(0, 1.15, R + 8.4)
    camera.lookAt(0, 0.15, 0)
  } else {
    // One pass of the deck, on a half-pipe that sits on the far side of the
    // fan (away from the headline) and above and below it: no card ever
    // crosses the copy column. `side` is the direction away from the copy.
    const side = opts.rtl ? -1 : 1
    const total = opts.cards.length
    for (let i = 0; i < total; i++) {
      const mat = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      const mesh = new Mesh(geo, mat)
      const a = (i / total) * Math.PI * 2 * 2.3
      const r = 3.2 + ((i * 37) % 10) / 10 * 1.6
      const z = -((i * 1.37) % 34)
      mesh.position.set(side * (0.9 + Math.abs(Math.cos(a)) * r), Math.sin(a) * r * 0.72, z)
      mesh.rotation.set(-Math.sin(a) * 0.35, Math.cos(a) * 0.35, (((i * 13) % 7) - 3) * 0.03)
      group.add(mesh)
      items.push({ mesh, mat, id: opts.cards[i % opts.cards.length].id, base: a, r, z, speed: 1 + ((i * 7) % 5) / 10, hover: 0 })
    }
    camera.position.set(0, 0, 6)
    camera.lookAt(0, 0, -10)
    const bg = getComputedStyle(document.body).backgroundColor
    scene.fog = new Fog(new Color(bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#f7f5f2'), 14, 46)
  }

  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    // Put the projection centre (the vanishing point) where the page asks:
    // render a sub-window of a wider virtual frame centred on that point.
    const fx = opts.focusX?.()
    if (fx != null && Number.isFinite(fx)) {
      const cx = Math.min(Math.max(fx, w * 0.15), w * 0.85)
      const fullW = 2 * Math.max(cx, w - cx)
      camera.aspect = fullW / h
      camera.setViewOffset(fullW, h, fullW / 2 - cx, 0, w, h)
    } else {
      camera.clearViewOffset()
      camera.aspect = w / h
    }
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(() => {
    resize()
    kick()
  })
  ro.observe(host)

  // Pointer: parallax (tunnel), drag + hover + pick (ring).
  const pointer = new Vector2(0, 0)
  const ray = new Raycaster()
  let hovered: Item | null = null
  let spin = 0
  let velocity = 0.06
  let dragging = false
  let dragX = 0
  let moved = 0
  const toLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }
  const onMove = (e: PointerEvent) => {
    toLocal(e)
    if (dragging) {
      const dx = e.clientX - dragX
      dragX = e.clientX
      moved += Math.abs(dx)
      spin += dx * 0.006
      velocity = dx * 0.0035
    }
    kick()
  }
  const onWinMove = (e: PointerEvent) => {
    if (opts.layout !== 'tunnel') return
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
  }
  const onDown = (e: PointerEvent) => {
    if (opts.layout !== 'ring') return
    dragging = true
    moved = 0
    dragX = e.clientX
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onUp = () => {
    dragging = false
  }
  const onClick = () => {
    if (opts.layout !== 'ring' || moved > 6) return
    if (hovered) opts.onPick?.(hovered.id)
  }
  const onLeave = () => {
    pointer.set(0, 0)
    hovered = null
    canvas.style.cursor = ''
  }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('click', onClick)
  window.addEventListener('pointermove', onWinMove, { passive: true })

  // Scroll speeds the tunnel.
  let lastY = window.scrollY
  let boost = 0
  const onScroll = () => {
    boost = Math.min(6, boost + Math.abs(window.scrollY - lastY) * 0.02)
    lastY = window.scrollY
    kick()
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  // Render only while on screen.
  let visible = true
  let raf = 0
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) kick()
  })
  io.observe(host)

  let last = performance.now()
  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (opts.layout === 'ring') {
      if (!dragging) {
        velocity += (0.06 * (opts.rtl ? -1 : 1) * dt - velocity) * 0.04
        spin += velocity
      }
      group.rotation.y = spin
      ray.setFromCamera(pointer, camera)
      const hit = ray.intersectObjects(items.map((i) => i.mesh))[0]
      hovered = hit ? (items.find((i) => i.mesh === hit.object) ?? null) : null
      canvas.style.cursor = hovered ? 'pointer' : dragging ? 'grabbing' : 'grab'
      for (const it of items) {
        it.hover += ((it === hovered ? 1 : 0) - it.hover) * 0.15
        it.mesh.scale.setScalar(1 + it.hover * 0.12)
        // a hovered card steps outward, toward the viewer
        const R = (items.length * 1.85) / (Math.PI * 2) + it.hover * 0.6
        it.mesh.position.set(Math.sin(it.base) * R, it.hover * 0.12, Math.cos(it.base) * R)
        it.back?.position.copy(it.mesh.position).multiplyScalar(1 - 0.012 / R)
        // Near side: the front face, bright. Far side: the turned face, dim.
        const toward = Math.cos(it.base + spin)
        it.mat.opacity = Math.max(0, Math.min(1, (toward + 0.15) / 0.5))
        if (it.back) (it.back.material as MeshBasicMaterial).opacity = Math.max(0, Math.min(0.42, (-toward + 0.1) * 0.6))
      }
    } else {
      boost *= 0.94
      const speed = 2.2 + boost
      camera.position.x += (pointer.x * 0.9 - camera.position.x) * 0.04
      camera.position.y += (pointer.y * 0.6 - camera.position.y) * 0.04
      camera.lookAt(camera.position.x * 0.2, camera.position.y * 0.2, -10)
      group.rotation.z += dt * 0.03 * (opts.rtl ? -1 : 1)
      for (const it of items) {
        it.z! += speed * it.speed! * dt
        if (it.z! > 4) it.z! -= 34
        it.mesh.position.z = it.z!
        // fade in from the far end, out as a card passes the camera
        const near = Math.min(1, Math.max(0, (4 - it.z!) / 4))
        // gone well before they converge, so the fan itself stays clear
        const far = Math.min(1, Math.max(0, (it.z! + 30) / 10))
        it.mat.opacity = 0.5 * Math.min(near, far)
      }
    }
    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  const refresh = () => {
    paintAll()
    if (scene.fog) {
      const bg = getComputedStyle(document.body).backgroundColor
      if (bg) (scene.fog as Fog).color = new Color(bg)
    }
    kick()
  }
  // Paint once the fonts are ready (a card in a fallback face looks wrong).
  paintAll()
  document.fonts?.ready.then(refresh).catch(() => {})
  kick()

  const mo = new MutationObserver(refresh)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] })
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  mq.addEventListener('change', refresh)

  return {
    refresh,
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      mq.removeEventListener('change', refresh)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
      window.removeEventListener('pointermove', onWinMove)
      window.removeEventListener('scroll', onScroll)
      textures.forEach((t) => t.dispose())
      items.forEach((it) => {
        it.mat.dispose()
        ;(it.back?.material as MeshBasicMaterial | undefined)?.dispose()
      })
      geo.dispose()
      renderer.dispose()
    },
  }
}
