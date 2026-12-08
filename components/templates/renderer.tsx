'use client'

import { cloneElement, useCallback, useEffect, useRef, useState } from 'react'
import {
  MapPin,
  Briefcase,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Mail,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { LangToggle, ThemeToggle } from '@/components/toggles'
import type { Profile } from '@/lib/schema'
import { SECTION_ORDERS, visibleSections, type SectionKey } from '@/lib/profile'
import { formatGpa, formatNumber, formatRange, resolveField, t, type Lang } from '@/lib/i18n'
import type { Template } from '@/lib/templates'
import { cn } from '@/lib/cn'
import { LottieMark } from '@/components/lottie-mark'
import { RetroGrid } from './retro-grid'
import { DawnSun } from './dawn-sun'
import { InkPage } from './ink-blot'
import { DeepWater } from './deep-water'
import { Storm } from './storm'
import { TeslaCoil } from './tesla-coil'
import { PetalFall } from './petal-fall'
import { LatticePanel, LatticeWall, Rosette } from './mashrabiya'
import { TowerFacade } from './tower'
import { CitySkyline } from './skyline'
import { BreezeSky } from './sky'
import { Seedling } from './seedling'
import { NightSky } from './night-sky'
import { AirDrift } from './air-drift'
import { Mast } from './mast'
import { SignalScene } from './signal-scene'
import { DawnHorizon } from './dawn-horizon'
import { FrostCorner, Icicles, Snowfall } from './frost'
import { BlueWhale } from './whale'
import { GalleryRoom } from './gallery'
import { Atrium } from './atrium'
import { SoulSky, RadiantHeart } from './soul'
import { MercuryStudio, LiquidDrop } from './mercury'
import { SynthHorizon, Cassette } from './cassette'
import { Postmark } from './postmark'
import { FoldStage } from './origami'
import { Planet, SpaceSky, Spiral } from './observatory'
import { LabYard } from './lab'
import { ArtMarks, ArtMarkAt } from './arts'
import { MeetingTable } from './boardroom'
import { PaperOrnament } from './paper-ornament'
import { ExperienceTimeline } from './experience'
import { ContactBody, EducationBody, ProjectBody, ProjectsFilter, SkillsBody } from './sections'

/* ═══════════════════════════════════════════════════════════════════════════
   ONE renderer for every template. Templates are data plus component variants,
   never 28 forks: `template` selects the background, hero layout, card shape,
   section order and motion character; the section logic below is shared.

   Two rules are enforced here and nowhere else, so no template can break them:
     · A section with no content is never rendered — no heading, no gap, no nudge.
     · The phone number is absent from the DOM when the student did not give one.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── Bilingual text node ───────────────────────────────────────────────────
   Stamps lang/dir on the node itself, so a field that fell back to Arabic
   inside an English page still renders right-to-left with the Arabic face.
   ────────────────────────────────────────────────────────────────────────── */

function Txt({
  value,
  lang,
  as: Tag = 'span',
  className,
}: {
  value: Parameters<typeof resolveField>[0]
  lang: Lang
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div' | 'li'
  className?: string
}) {
  const f = resolveField(value, lang)
  if (!f) return null
  return (
    <Tag className={className} lang={f.lang} dir={f.lang === 'ar' ? 'rtl' : 'ltr'}>
      {f.text}
    </Tag>
  )
}

/* ── Scroll reveal ─────────────────────────────────────────────────────────
   The entire public-route motion layer: about 700 bytes, versus 45 KB gz for
   GSAP + ScrollTrigger, which the measured framework floor cannot afford
   (design-system/nuqush/pages/public.md).
   ────────────────────────────────────────────────────────────────────────── */

export function RevealObserver({ scope }: { scope: React.RefObject<HTMLElement | null> }) {
  useEffect(() => {
    const root = scope.current
    if (!root) return

    document.documentElement.dataset.motionReady = '1'

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const els = root.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [scope])

  return null
}

/* ── Pointer tilt ──────────────────────────────────────────────────────────
   One delegated listener for the whole page, rAF-throttled, writing only two
   CSS custom properties. The rotation itself is done by CSS (templates.css),
   so JavaScript never touches `transform` and there is nothing to recompute on
   scroll.

   Skipped entirely on touch and under reduced motion, where --tx/--ty stay
   unset and the CSS resolves to no rotation.
   ────────────────────────────────────────────────────────────────────────── */

export function useTilt(scope: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current
    if (!root) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    // The hovered [data-tilt] AND its [data-tilt] ancestors: a magnetic button
    // inside a spotlight card keeps the card's spotlight alive.
    let active: HTMLElement[] = []
    let pointer = { x: 0, y: 0 }

    const clear = (el: HTMLElement) => {
      el.style.removeProperty('--tx')
      el.style.removeProperty('--ty')
      el.style.removeProperty('--px')
      el.style.removeProperty('--py')
    }

    const chainOf = (el: HTMLElement | null) => {
      const out: HTMLElement[] = []
      while (el) {
        out.push(el)
        el = el.parentElement?.closest<HTMLElement>('[data-tilt]') ?? null
      }
      return out
    }

    const apply = () => {
      frame = 0
      for (const el of active) {
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height) continue
        const tx = Math.max(-1, Math.min(1, ((pointer.x - r.left) / r.width) * 2 - 1))
        const ty = Math.max(-1, Math.min(1, ((pointer.y - r.top) / r.height) * 2 - 1))
        el.style.setProperty('--tx', tx.toFixed(3))
        el.style.setProperty('--ty', ty.toFixed(3))
        // Pixels inside the element, for the spotlight and the glare.
        el.style.setProperty('--px', `${(pointer.x - r.left).toFixed(1)}px`)
        el.style.setProperty('--py', `${(pointer.y - r.top).toFixed(1)}px`)
      }
    }

    const onMove = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt]') : null
      if (target !== active[0]) {
        const next = chainOf(target)
        for (const el of active) if (!next.includes(el)) clear(el)
        active = next
      }
      if (!active.length) return
      pointer = { x: e.clientX, y: e.clientY }
      if (!frame) frame = requestAnimationFrame(apply)
    }

    const onLeave = () => {
      active.forEach(clear)
      active = []
    }

    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      if (frame) cancelAnimationFrame(frame)
      active.forEach(clear)
    }
  }, [scope])
}

/* ── Bento masonry ─────────────────────────────────────────────────────────
   A grid stretches every tile to the tallest in its row, so a short section
   beside Projects became a tall empty card (owner, 2026-10-04). Each tile
   keeps its own height instead: the grid runs on 8px rows and each tile
   spans as many as its content needs, so short tiles stack under each other
   beside a tall one. offsetHeight ignores the reveal's transforms. Without
   JS the class is never added and the plain grid stands.
   ────────────────────────────────────────────────────────────────────────── */
function useMasonry(ref: React.RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const grid = ref.current
    if (!on || !grid) return
    const ROW = 8
    let raf = 0
    const layout = () => {
      raf = 0
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 24
      grid.style.setProperty('--masonry-gap', `${gap}px`)
      for (const el of Array.from(grid.children) as HTMLElement[]) {
        const h = el.offsetHeight
        el.style.gridRowEnd = `span ${Math.max(1, Math.ceil((h + gap) / ROW))}`
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(layout)
    }
    grid.classList.add('is-masonry')
    layout()
    const ro = new ResizeObserver(schedule)
    ro.observe(grid)
    Array.from(grid.children).forEach((c) => ro.observe(c))
    document.fonts?.ready.then(schedule).catch(() => {})
    return () => {
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
      grid.classList.remove('is-masonry')
      Array.from(grid.children).forEach((c) => ((c as HTMLElement).style.gridRowEnd = ''))
    }
  }, [ref, on])
}


/* ── Background systems ────────────────────────────────────────────────────
   Three orbs, transform-only drift, paused when the tab is hidden (the
   [data-motion='paused'] rule in globals.css). Colours come from templates.css.
   ────────────────────────────────────────────────────────────────────────── */

function Background({ template }: { template: Template }) {
  const orb = (n: 1 | 2 | 3, style: React.CSSProperties) => (
    <span className="orb" data-orb={n} style={style} key={n} />
  )
  // A covering scene paints over everything in this layer, so the sun, the
  // grid and the orbs would animate forever without a pixel reaching the
  // screen. Keep only the flat ground colour as the poster under the scene.
  if (template.media?.backgroundFit === 'cover') {
    return (
      <div className="tpl-bg" data-bg={template.background} aria-hidden="true">
        {template.background === 'dawn' ? <span className="tpl-sky" /> : null}
      </div>
    )
  }
  // Paper has no orbs at all: the ground colour plus a static grain, drawn by
  // CSS on this layer. Nothing here ever animates — paper does not move.
  if (template.background === 'paper') {
    return <div className="tpl-bg" data-bg="paper" aria-hidden="true" />
  }
  return (
    <div className="tpl-bg" data-bg={template.background} aria-hidden="true">
      {template.background === 'dawn' ? <span className="tpl-sky" /> : null}

      {/* Signature layers, one per background system. Orbs come after so they
          sit on top of the field or the floor. */}
      {template.background === 'prism' ? <span className="prism-field" /> : null}
      {template.background === 'dawn' ? (
        <>
          <DawnSun />
          <RetroGrid />
        </>
      ) : null}
      {template.background === 'ink' ? <InkPage /> : null}
      {template.background === 'deep' ? <DeepWater /> : null}
      {template.background === 'volt' ? <Storm /> : null}
      {template.background === 'bloom' ? <PetalFall /> : null}
      {template.background === 'lattice' ? <LatticeWall /> : null}
      {/* فن: the gallery wall. A pool of light from the ceiling and the rail
          the works hang from — both painted once, neither animated. */}
      {template.background === 'gallery' ? (
        <div className="gallery-wall" aria-hidden="true">
          {/* A gallery by day: white wall, spotlights, a wooden floor, and the
              works — La Gioconda in a gilded frame among four drawn paintings
              (components/templates/gallery.tsx). */}
          <GalleryRoom />
        </div>
      ) : null}
      {template.background === 'city' ? <CitySkyline /> : null}
      {/* نسيم: a drawn sky — sun or moon, cumulus, a flock, hazy hills, stars
          after dark. All SVG/CSS, and only `transform`/`opacity` ever animate,
          so the whole backdrop is compositor work (components/templates/sky.tsx). */}
      {template.background === 'breeze' ? <BreezeSky /> : null}
      {/* ثُرَيّا: a drawn night sky — stars, the Seven Sisters, chart lines, the
          Milky Way; ink on parchment by day (components/templates/night-sky.tsx). */}
      {template.background === 'night' ? <NightSky /> : null}
      {/* رَفيف: feathers drifting down and the currents they ride
          (components/templates/air-drift.tsx). */}
      {template.background === 'air' ? <AirDrift /> : null}
      {/* مَدى: range rings across the page and a far horizon with the lights
          of the towns the signal reaches (components/templates/mast.tsx). */}
      {template.background === 'signal' ? <SignalScene /> : null}
      {/* تسلا: the yard of the laboratory along the foot of the viewport, its
          coronas never out (components/templates/lab.tsx). */}
      {template.background === 'volt' ? <LabYard /> : null}
      {/* مَجلِس: the glass atrium overhead, sun through the panes
          (components/templates/atrium.tsx). */}
      {template.background === 'boardroom' ? <Atrium /> : null}
      {/* إيمان: veils of light, a rising column, motes rising like prayer,
          stars at night (components/templates/soul.tsx). */}
      {template.background === 'soul' ? <SoulSky /> : null}
      {/* زِئبق: a studio of chrome droplets (components/templates/mercury.tsx). */}
      {template.background === 'mercury' ? <MercuryStudio /> : null}
      {/* كاسيت: the outrun horizon — sun, mountains, running grid
          (components/templates/cassette.tsx). */}
      {template.background === 'synth' ? <SynthHorizon /> : null}

      {orb(1, {
        inlineSize: '52vmax',
        blockSize: '52vmax',
        insetInlineStart: '-14vmax',
        insetBlockStart: '-16vmax',
        ['--orb-duration' as string]: '32s',
        ['--orb-dx' as string]: '7%',
        ['--orb-dy' as string]: '6%',
      })}
      {orb(2, {
        inlineSize: '40vmax',
        blockSize: '40vmax',
        insetInlineEnd: '-10vmax',
        insetBlockStart: '8vmax',
        ['--orb-duration' as string]: '28s',
        ['--orb-dx' as string]: '-6%',
        ['--orb-dy' as string]: '9%',
      })}
      {orb(3, {
        inlineSize: '44vmax',
        blockSize: '44vmax',
        insetInlineStart: '18vmax',
        insetBlockEnd: '-20vmax',
        ['--orb-duration' as string]: '36s',
        ['--orb-dx' as string]: '5%',
        ['--orb-dy' as string]: '-7%',
      })}
    </div>
  )
}

/* ── Shared bits ───────────────────────────────────────────────────────────── */

const GLASS: Record<Template['glass'], string> = {
  subtle: 'glass-subtle',
  default: 'glass',
  strong: 'glass-strong',
}

/** A CV date range, rendered as the student wrote it, localised where it can be. */
function DateRange({ from, to, lang }: { from?: string; to?: string; lang: Lang }) {
  const text = formatRange(from, to, lang)
  if (!text) return null
  return (
    <p className="text-[var(--nq-muted-foreground)] mt-0.5 text-sm tabular-nums">
      <time>{text}</time>
    </p>
  )
}

function Pill({ children }: { children: React.ReactNode }) {
  // `data-pill` is the hook a template uses to restyle these without the
  // renderer knowing which template is asking — ورقة squares them off into
  // printed chips, for instance.
  return (
    <span
      data-pill
      className="inline-flex items-center rounded-full border border-[var(--nq-border)] px-2.5 py-0.5 text-sm"
    >
      {children}
    </span>
  )
}


function SectionShell({
  title,
  glass,
  children,
  span = 1,
  art,
  artSide = 'start',
  stacked = false,
  wide = false,
  id,
}: {
  id?: string
  /** Heading above, content at full width: for sections that lay out their
   *  own columns (the experience timeline and its 3D stage). */
  wide?: boolean
  title: string
  glass: string
  children: React.ReactNode
  /** Bento column span, chosen from the section's data volume. */
  span?: 1 | 2 | 3
  /** Optional illustration. */
  art?: React.ReactNode
  /** 'start' = under the heading; 'end' = its own column on the far side. */
  artSide?: 'start' | 'end'
  /** Heading above the content instead of beside it. */
  stacked?: boolean
}) {
  // A bento tile is roughly a third of the page, and giving a heading its own
  // column inside one leaves the content about 250px wide: «الجامعة الأردنية»
  // broke over two lines and the skill pills stacked one per row. In a tile
  // the heading goes on top, with the art tucked into the space beside it.
  if (stacked || wide) {
    return (
      <section id={id} data-reveal className={cn('scroll-mt-24', span > 1 && `span-${span}`)}>
        <div className={cn(GLASS[glass as Template['glass']], 'section-panel h-full p-6 md:p-8')}>
          <div className="mb-5 flex items-start justify-between gap-4">
            {/* min-w-0: a long heading in a narrow bento tile pushed the art
                past the card edge instead of wrapping. */}
            <h2 className="heading-rule min-w-0 text-2xl [overflow-wrap:anywhere]">{title}</h2>
            {art ? <div className="w-16 shrink-0 md:w-20">{art}</div> : null}
          </div>
          {children}
        </div>
      </section>
    )
  }

  // The reveal animates the outer element and the tilt animates the inner one.
  // Sharing a node would mean two rules writing `transform`, and the reveal's
  // `transform: none` end state would cancel the tilt.
  return (
    <section id={id} data-reveal className={cn('scroll-mt-24', span > 1 && `span-${span}`)}>
      <div className={cn(GLASS[glass as Template['glass']], 'section-panel h-full p-6 md:p-8')}>
        {/* At full width a stacked heading leaves short sections — education,
            skills, contact — hugging one edge with a field of empty space
            beside them. Giving the heading its own column fills the card and
            reads as a label/value pair, which is what these sections are. */}
        <div
          className={cn(
            'section-grid grid gap-5 lg:gap-10',
            artSide === 'end' && art
              ? 'lg:grid-cols-[minmax(min-content,14%)_1fr_auto] lg:items-center'
              : 'lg:grid-cols-[minmax(min-content,16%)_1fr]'
          )}
          // A stable hook so a template can retune the heading column without
          // the renderer knowing which one is asking.
          data-art-side={art ? artSide : undefined}
        >
          <div>
            <h2 className="heading-rule text-2xl">{title}</h2>
            {artSide === 'start' ? art : null}
          </div>
          <div>{children}</div>
          {artSide === 'end' && art ? <div className="justify-self-end">{art}</div> : null}
        </div>
      </div>
    </section>
  )
}

const PROJECTS_ART = '/lottie/projects.lottie'
const EDUCATION_ART = '/lottie/education.lottie'
const SKILLS_ART = '/lottie/skills.lottie'
const CONTACT_ART = '/lottie/contact.lottie'
// Added 2026-10-01 at the owner's request, picked from a frame-by-frame sheet:
// both stay whole for their whole loop (no assembling from nothing), and
// share the indigo + gold of the education cap.
const ACTIVITIES_ART = '/lottie/activities.json' // LottieFiles 92248, a medal swinging on its ribbon, 45 KB

/* ── Avatar ────────────────────────────────────────────────────────────────
   Most students will not upload a photo, so the fallback is the design, not an
   error state: their initials on the template's accent. Nothing here ever
   renders an empty circle or a placeholder silhouette.
   ────────────────────────────────────────────────────────────────────────── */

function initialsOf(name: string): string {
  // Two things Arabic needs that a naive first-letter-of-each-word does not do.
  //
  // Strip the definite article: the first letter of «الشوابكة» is the alif of
  // «ال», which carries no identity. Without this, «ليان الشوابكة» initialled
  // to «لا» — which is also the Arabic word for "no".
  //
  // Then join with a zero-width non-joiner: Arabic letters connect, so «ل» and
  // «ش» set next to each other fuse into a shape that reads as a different
  // word. U+200C keeps them as two separate initials.
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w.replace(/^ال(?=.)/, ''))[0])
    .filter(Boolean)
    .join('‌')
}

function Avatar({ profile, lang }: { profile: Profile; lang: Lang }) {
  const name = resolveField(profile.fields.fullName, lang)?.text ?? ''
  const initials = initialsOf(name)

  return (
    <div
      data-hero-item
      data-avatar
      // glass-strong, not subtle: on the فجر cover the circle overlaps a peach
      // band and the accent initials measured 4.31:1 on subtle glass — a fail.
      // `data-avatar` lets a template recast the circle entirely — ورقة turns
      // it into an embossed seal.
      className="glass-strong flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full md:size-32"
    >
      {profile.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- a student photo
        // is an arbitrary remote URL; next/image would need every host allowed.
        <img
          src={profile.avatar}
          alt={name}
          width={128}
          height={128}
          className="size-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span
          aria-hidden="true"
          className="text-3xl font-extrabold md:text-4xl"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--nq-accent)' }}
        >
          {initials}
        </span>
      )}
    </div>
  )
}

/* ── How wide a section tile should be ─────────────────────────────────────
   Driven by how much the student actually wrote, not by which section it is.
   A profile with one project should not get a tile twice the width of the same
   tile on a profile with six.
   ────────────────────────────────────────────────────────────────────────── */

function sectionSpan(key: SectionKey, profile: Profile): 1 | 2 | 3 {
  const s = profile.sections
  switch (key) {
    case 'projects':
      return s.projects.length >= 4 ? 3 : s.projects.length >= 2 ? 2 : 1
    case 'experience':
      return s.experience.length >= 2 ? 2 : 1
    case 'volunteering':
      return s.volunteering.length >= 2 ? 2 : 1
    case 'activities':
      return s.activities.length >= 3 ? 2 : 1
    case 'skills':
      return s.skills.length >= 8 ? 2 : 1
    case 'links':
      return s.links.length >= 5 ? 2 : 1
    default:
      return 1
  }
}

/* ── Hero variants ─────────────────────────────────────────────────────────── */

function Hero({ profile, template, lang }: RenderProps) {
  const name = resolveField(profile.fields.fullName, lang)
  const edu = profile.sections.education
  const glass = GLASS[template.glass]

  // Word-level split: Arabic is cursive, so a character split breaks the
  // joining forms and the word stops being readable.
  const words = (name?.text ?? '').split(/\s+/).filter(Boolean)

  const centered = template.hero === 'centered'

  const pills = (
    <div className={cn('flex flex-wrap gap-2', centered && 'justify-center')} data-hero-item>
      {edu?.university ? <Pill>{resolveField(edu.university, lang)?.text}</Pill> : null}
      {edu?.major ? <Pill>{resolveField(edu.major, lang)?.text}</Pill> : null}
      {edu?.year ? (
        <Pill>
          {lang === 'ar' ? 'سنة ' : 'Year '}
          {formatNumber(edu.year, lang)}
        </Pill>
      ) : null}
      {typeof edu?.gpa === 'number' ? (
        <Pill>
          {lang === 'ar' ? 'معدّل ' : 'GPA '}
          {formatGpa(edu.gpa, lang)}
        </Pill>
      ) : null}
    </div>
  )

  const headline = (
    <h1
      className="text-[clamp(2.25rem,7vw,3.75rem)] font-extrabold"
      lang={name?.lang}
      dir={name?.lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {words.map((w, i) => (
        <span className="word" key={`${w}-${i}`}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </h1>
  )

  const location = resolveField(profile.fields.location, lang)
  const tagline = (
    <>
      <Txt
        value={profile.fields.tagline}
        lang={lang}
        as="p"
        className="text-[var(--nq-muted-foreground)] text-lg"
      />
      {location ? (
        <p
          className={cn(
            'text-[var(--nq-muted-foreground)] mt-1 flex items-center gap-1.5 text-sm',
            centered && 'justify-center'
          )}
          lang={location.lang}
          dir={location.lang === 'ar' ? 'rtl' : 'ltr'}
        >
          <MapPin aria-hidden className="size-4 shrink-0" />
          {location.text}
        </p>
      ) : null}
    </>
  )

  const about = (
    <Txt value={profile.fields.about} lang={lang} as="p" className={cn('measure', centered && 'mx-auto')} />
  )

  if (template.hero === 'feature') {
    // صقيع: a frosted pane. Icicles hang from the card's top edge, frost
    // ferns grow in from its corners, snow falls inside it, and the portrait
    // sits in a ring of ice — a pane cleared with a glove (frost.tsx).
    return (
      <header className={cn(glass, 'tilt frost-hero')} data-tilt>
        <Icicles />
        <FrostCorner corner="start" />
        <FrostCorner corner="end" />
        <Snowfall />
        <div className="frost-pane">
          <Avatar profile={profile} lang={lang} />
        </div>
        <div className="frost-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'cover') {
    // فجر: one scene, no halves. The drawn horizon fills the card; the
    // writing stands in the sky at the start side; the portrait rises on the
    // horizon at the end side where the sun is (dawn-horizon.tsx).
    const art = template.media?.hero
    const pine = template.media?.heroGround
    return (
      <header className={cn(glass, 'tilt cover-hero')} data-tilt>
        <DawnHorizon />
        {art ? <LottieMark src={art} className="cover-art" /> : null}
        {/* The treeline: one pine, seven times, at different sizes and
            speeds, some mirrored, so the wind does not move them as one. */}
        {pine
          ? [1, 2, 3, 4, 5, 6, 7].map((n) => (
              <LottieMark key={n} src={pine} className="cover-tree" data-side={n % 3 === 1 ? 'end' : undefined} speed={0.45 + (n % 4) * 0.12} />
            ))
          : null}
        <div className="cover-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
        <div className="cover-sun">
          <Avatar profile={profile} lang={lang} />
        </div>
      </header>
    )
  }

  if (template.hero === 'centered') {
    // A page torn out of a notebook. Every element is a real thing such a page
    // has, and together they are the template's identity — ورقة spends its
    // budget on paper craft rather than on colour:
    //
    //   · faint blue rules across the sheet, and a terracotta margin down the
    //     start edge, exactly where a school notebook prints one
    //   · the avatar recast as a seal pressed into the sheet (effects.css)
    //   · a carved rosette between two fading hairlines. Arabic letters join,
    //     so a drop cap is impossible; the ornament carries that weight
    //   · one full-bleed hairline where the letterhead ends and the letter
    //     begins, so the paragraph below reads as the body of a letter
    //   · a sheet of paper folding itself into a crane, sketched in the far
    //     margin — the hero mark, and the only moving thing on the sheet
    //   · the corner folded over all of it, and a real shadow under the whole
    //     page so it lifts off the desk
    const art = template.media?.hero
    return (
      <header
        className={cn(glass, 'tilt paper-sheet relative overflow-hidden px-6 py-10 text-center md:px-14 md:py-16')}
        data-tilt
      >
        <span className="paper-margin" aria-hidden="true" />
        {/* display:none below xl, and a display:none LottieMark is never
            fetched or started — a phone renders the page, not the scenery. */}
        {art ? <LottieMark src={art} className="paper-crane" /> : null}

        <div className="relative z-[1] flex flex-col items-center gap-4">
          <Avatar profile={profile} lang={lang} />
          <div data-hero-item>{headline}</div>
          <PaperOrnament />
          <div data-hero-item className="paper-lede">{tagline}</div>
          {pills}
          <span className="paper-divide -mx-6 md:-mx-14" aria-hidden="true" />
          <div data-hero-item className="paper-lede">
            {about}
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'split') {
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt relative p-7 md:p-10')} data-tilt>
        {/* Shine ring: a rotating conic gradient seen only through a 1.5px
            border mask. Rotation is transform-only. */}
        <span className="shine-ring" aria-hidden="true">
          <span className="shine-spin" />
        </span>
        <div className="grid items-center gap-6 md:grid-cols-5 xl:gap-10">
          <div className="md:col-span-3">
            <div data-hero-item>{headline}</div>
            <div data-hero-item className="mt-3">
              {tagline}
            </div>
            <div data-hero-item className="mt-4">
              {about}
            </div>
          </div>
          <div className="flex flex-col gap-4 md:col-span-2">
            {art ? (
              <LottieMark
                src={art}
                className="mx-auto hidden aspect-square w-full max-w-64 md:block"
              />
            ) : null}
            {pills}
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'table') {
    // The meeting, seen from above. The portrait takes the head seat; the
    // others belong to whoever is being met. The table is drawn because every
    // meeting illustration in the catalogue already has people in it, and a
    // portrait placed beside those people is a fifth stranger.
    const deal = template.media?.hero
    return (
      <header className={cn(glass, 'tilt table-hero')} data-tilt>
        <div className="table-stage">
          <MeetingTable />
          {deal ? <LottieMark src={deal} className="table-deal" speed={0.6} /> : null}
          <div className="table-head">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="table-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'frame') {
    // A gallery, and the person is the first work hung in it. The portrait is
    // mounted and framed with a museum label under it; the other works on the
    // wall are where the colour lives.
    const work = template.media?.hero
    return (
      <header className={cn(glass, 'tilt frame-hero')} data-tilt>
        <div className="hang">
          <div className="hang-wire" aria-hidden="true" />
          <figure className="framed" data-piece="portrait">
            <div className="framed-mount">
              <Avatar profile={profile} lang={lang} />
            </div>
          </figure>
          {/* The museum label. A caption gives a work its name, its medium and
              its year — which is what the top of a CV is. */}
          <figcaption className="plaque">
            <span className="plaque-rule" aria-hidden="true" />
            {headline}
            {tagline}
          </figcaption>
        </div>

        <div className="frame-body">
          {pills}
          <div data-hero-item>{about}</div>
          <ArtMarks />
        </div>

        {/* Two more works on the same wall, hung off the eye line. */}
        {work ? (
          <>
            <LottieMark src={work} className="framed-work" data-work="1" speed={0.4} />
            <LottieMark src={work} className="framed-work" data-work="2" speed={0.28} />
          </>
        ) : null}
      </header>
    )
  }

  if (template.hero === 'pin') {
    // The world, and the person as a pin stuck in it. The map fills the card,
    // the marker is planted on it with the portrait in its head, and the ring
    // is still going out from where it landed.
    const globe = template.media?.heroCorner
    return (
      <header className={cn(glass, 'tilt pin-hero')} data-tilt>
        {/* No map in here: the world is the page behind this card, and the
            cards are thin enough to show it. */}
        {globe ? <LottieMark src={globe} className="pin-globe" speed={0.25} /> : null}

        <div className="pin-mark">
          <div className="pin-ping" aria-hidden="true" />
          <div className="pin-head">
            <Avatar profile={profile} lang={lang} />
          </div>
          <span className="pin-point" aria-hidden="true" />
        </div>

        <div className="pin-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'window') {
    // A Times Square facade, and the portrait is the BILLBOARD on it: a LED
    // screen framed by a marquee of chasing bulbs, a canopy throwing light
    // down the wall, a red neon sign down the edge, the street door glowing at
    // the foot. The building stands on the card's floor at the end column and
    // the writing sits beside it with a neon tube under the name.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt window-hero')} data-tilt>
        {/* The cityscape along the foot of the card, full width, behind the
            facade. Absolute, so it adds a city without adding height; the
            writing keeps a band of padding above it. */}
        {art ? (
          <div className="window-cityline" aria-hidden="true">
            {/* The art's buildings sit on one side of a very wide frame, so
                one copy stretched across the card is mostly empty sky. Three
                copies at the art's own ratio, the middle one mirrored, run
                the skyline along the whole foot. */}
            <LottieMark src={art} className="window-cityline-tile" />
            <LottieMark src={art} className="window-cityline-tile" data-side="end" />
            <LottieMark src={art} className="window-cityline-tile" />
          </div>
        ) : null}

        <div className="window-tower">
          <TowerFacade />
          <div className="window-mine">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="window-body">
          <div data-hero-item>{headline}</div>
          <span className="window-neon-rule" aria-hidden="true" />
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'screen') {
    // The portrait sits in an opening cut THROUGH the screen — the lattice
    // runs behind and around it, and a turned ring closes the edge so it reads
    // as a hole in the woodwork rather than a photo pasted on a pattern.
    return (
      <header className={cn(glass, 'tilt screen-hero')} data-tilt>
        {/* The شمسة hangs in the empty corner, away from the window — carved
            into the wall of the room rather than hung inside the screen. */}
        <Rosette />

        <div className="screen-window">
          <LatticePanel />
          <div className="screen-opening">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="screen-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'kite') {
    // A kite is the one thing that makes a breeze visible, and it comes with a
    // string — so the page gets the relationship سِيق and مُحيط are built on:
    // the art is not beside the person, it is ATTACHED to them. The kites fly
    // in the far corner, the string runs down across the card, and the
    // portrait sits at the bottom of it holding on.
    //
    // There is NO card. The second build put the kites on a white panel and
    // the owner called it «سيء للغاية»: a kite on a card is a sticker, a kite
    // in the sky is a kite. So the hero is the open sky itself — the drawn
    // backdrop shows through, the writing sits on it (measured against the
    // deepest sky overhead), and the kite column holds the art at the top and
    // the hand on the string at the foot.
    const art = template.media?.hero
    return (
      <header className="kite-hero">
        <div className="kite-sky">
          {art ? <LottieMark src={art} className="kite-flight" /> : null}

          {/* The string: from the hand up to where the kites' own strings
              gather. Stretched to the column with preserveAspectRatio="none",
              so its ends stay pinned however wide the column gets. */}
          <svg
            className="kite-string"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M15 76 C 15 66, 20 56, 30 46" />
          </svg>

          {/* The portrait at the FOOT of the column, under the kites, because
              that is where the person flying them stands. */}
          <div className="kite-holder">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="kite-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'hanging') {
    // Mostly empty on purpose. Sakura is a composition before it is a colour:
    // asymmetry, a lot of air, and one branch off to a corner. The content is
    // pushed to the lower start of the card and the blossoms hang above it.
    //
    // The same 1.5 KB blossom is drawn three times at three sizes rather than
    // fetching a branch, which the free catalogue does not have.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt hanging-hero')} data-tilt>
        {art ? (
          // One branch, entering from the top corner and reaching across the
          // empty half of the card. It is a real cherry branch — brown wood,
          // five-petal blossoms, a few leaves — so nothing here recolours it.
          //
          // Two elements, not one, and that is a performance fix rather than a
          // structural preference: the fade lives on the wrapper and the mirror
          // on the art. Putting a mask and a transform on the SAME element that
          // holds a canvas repainting every frame forces the whole region to be
          // re-rastered on the CPU each frame — measured at 2300ms of main
          // thread per 5s of scrolling, against 1190ms with them split.
          <div className="hanging-branch" aria-hidden="true">
            <LottieMark src={art} className="hanging-branch-art" speed={0.7} />
          </div>
        ) : null}

        <div className="hanging-body">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar profile={profile} lang={lang} />
            <div data-hero-item className="min-w-0 flex-1">
              {headline}
            </div>
          </div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'mast') {
    // مَدى means range — how far a signal actually gets. The first version of
    // this hero said that with a dotted reticle, which is a diagram and not a
    // place. This is the structure: a mast with its lamp lit, the portrait
    // standing at the foot of it, and the range opening out across the card.
    // Second pass: the mast is DRAWN at full height (mast.tsx) — the old
    // catalogue icon was the size of a stamp, and range needs distance in it.
    return (
      <header className={cn(glass, 'tilt mast-hero')} data-tilt>
        <div className="mast-tower">
          <Mast />

          {/* The range. Three rings opening from the lamp and dying out at the
              far edge — scale and opacity only, so the compositor runs them
              and the main thread never sees a frame. */}
          <div className="mast-range" aria-hidden="true">
            <span data-ring="1" />
            <span data-ring="2" />
            <span data-ring="3" />
          </div>

          <div className="mast-foot">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="mast-main">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'coil') {
    // The machine this template is named after, on the page. The first version
    // was a "spark gap" — two separate plates with an arc between them — which
    // was a neat diagram of Tesla's idea and read as a layout that had come
    // apart. A coil is one object, and the portrait stands at the foot of it.
    return (
      <header className={cn(glass, 'tilt coil-hero')} data-tilt>
        <div className="coil-stage">
          <TeslaCoil />
          <div className="coil-base">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>

        <div className="coil-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'breakout') {
    // The art hangs ABOVE the card, over its top edge, which is the one thing
    // no other hero here does — every other template keeps its art inside the
    // frame. A card that cannot hold its own contents is the whole idea.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt breakout-hero')} data-tilt>
        {art ? <LottieMark src={art} className="breakout-art" /> : null}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar profile={profile} lang={lang} />
            <div data-hero-item className="min-w-0 flex-1">
              {headline}
            </div>
          </div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'sunlit') {
    // One card, two halves: the lit one carries who they are, the shaded one
    // carries what they say, and the edge between them is the only hard line
    // on the page. The frond sits in the shade and throws a real drop-shadow
    // of its own silhouette, which is where the template's name comes from.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt sunlit-hero')} data-tilt>
        <div className="sunlit-lit">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar profile={profile} lang={lang} />
            <div data-hero-item className="min-w-0 flex-1">
              {headline}
            </div>
          </div>
          <div data-hero-item>{tagline}</div>
          {pills}
        </div>
        <div className="sunlit-shade">
          {/* Behind the paragraph on purpose: the sentence is read THROUGH the
              shadow, which is the whole picture. What makes that legible is
              the shadow's strength, not its position — see the opacity note in
              effects.css. */}
          {art ? <LottieMark src={art} className="sunlit-frond" /> : null}
          <div data-hero-item className="relative">
            {about}
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'porthole') {
    // A window onto the deep, with the glass between you and it: a thick rim,
    // eight rivets, a curved highlight across the pane, and one creature
    // drifting behind it. Nothing else in the set frames its art as something
    // you are looking THROUGH.
    return (
      <header className={cn(glass, 'tilt p-7 md:p-10 lg:p-12')} data-tilt>
        <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <Avatar profile={profile} lang={lang} />
              <div data-hero-item className="min-w-0 flex-1">
                {headline}
              </div>
            </div>
            <div data-hero-item>{tagline}</div>
            {pills}
            <div data-hero-item>{about}</div>
          </div>
          <div className="porthole">
            <div className="porthole-glass">
              {/* A blue whale passing the glass, drawn (whale.tsx) — at the
                  owner's request, in place of the fetched jellyfish. */}
              <BlueWhale />
            </div>
            <span className="porthole-shine" aria-hidden="true" />
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'blocks') {
    // The hero IS a composition: five cells in a grid, separated by the rules
    // that a 1px gap over a ruled background draws for free. No other hero in
    // the set is built out of cells; the rest are all text beside a picture.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt blocks-hero')} data-tilt>
        <div className="blocks-cell blocks-name">
          <div data-hero-item>{headline}</div>
          <div data-hero-item className="mt-3">
            {tagline}
          </div>
        </div>
        <div className="blocks-cell blocks-art">
          {art ? <LottieMark src={art} className="blocks-art-inner" /> : null}
        </div>
        <div className="blocks-cell blocks-about" data-hero-item>
          {about}
        </div>
        <div className="blocks-cell blocks-pills">{pills}</div>
        <div className="blocks-cell blocks-face">
          <Avatar profile={profile} lang={lang} />
        </div>
      </header>
    )
  }

  if (template.hero === 'gate') {
    // A niche cut into the card: an arch with the carved gate inside it and
    // the portrait standing in the doorway, overlapping its lower edge. Where
    // ثُرَيّا's orbit puts the student inside a diagram, this puts them inside
    // a piece of architecture.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt p-7 md:p-10 lg:p-12')} data-tilt>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14">
          <div className="flex flex-col gap-4">
            <div data-hero-item>{headline}</div>
            <div data-hero-item>{tagline}</div>
            {pills}
            <div data-hero-item>{about}</div>
          </div>
          <div className="gate-frame">
            <div className="gate-niche">
              {art ? <LottieMark src={art} className="gate-art" /> : null}
            </div>
            <div className="gate-figure">
              <Avatar profile={profile} lang={lang} />
            </div>
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'ribbon') {
    // Two registers with one moving line between them: who they are above it,
    // what they carry below. The line runs the full width of the card, past
    // the padding on both sides, so the hero reads as a surface something
    // crossed rather than as a box with a picture in it.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt overflow-hidden px-7 pt-9 pb-8 md:px-12 md:pt-14 md:pb-10')} data-tilt>
        <div className="flex max-w-4xl flex-col gap-4">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          <div data-hero-item>{about}</div>
        </div>

        <span className="ribbon-stroke -mx-7 md:-mx-12" aria-hidden="true">
          {art ? <LottieMark src={art} className="ribbon-art" fit="cover" speed={0.35} /> : null}
        </span>

        <div className="flex flex-wrap items-center gap-5">
          <Avatar profile={profile} lang={lang} />
          {pills}
        </div>
      </header>
    )
  }

  if (template.hero === 'orbit') {
    // The rings turn around the avatar rather than beside it: the student is
    // the star at the centre of their own chart, and the bright points on the
    // orbits are everything else on the page. Nothing else in the set puts the
    // portrait inside the art.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt relative overflow-hidden p-7 md:p-10 lg:p-12')} data-tilt>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14">
          <div className="flex flex-col gap-4">
            <div data-hero-item>{headline}</div>
            <div data-hero-item>{tagline}</div>
            {pills}
            <div data-hero-item>{about}</div>
          </div>
          <div className="orbit-frame">
            {art ? <LottieMark src={art} className="orbit-rings" /> : null}
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'seedling') {
    // بادِرة: the person IS the first green. A seedling grows out of a bed of
    // soil at the foot of the card — the stem draws itself, the leaves unfold
    // — and the portrait is the bud that opens at the top of it. The art is
    // attached to the person, which is what makes a hero a place.
    return (
      <header className={cn(glass, 'tilt seed-hero')} data-tilt>
        <div className="seed-stage">
          <Seedling />
          <div className="seed-bud">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>
        <div className="seed-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'droplet') {
    // زِئبق: a living drop of mercury, the portrait at its centre.
    return (
      <header className={cn(glass, 'tilt merc-hero')} data-tilt>
        <div className="merc-stage">
          <span className="merc-shadow" aria-hidden="true" />
          <LiquidDrop />
          <div className="merc-portrait">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>
        <div className="merc-text">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'observatory') {
    return (
      <header className="galaxy-hero">
        <div className="space-hero-worlds" aria-hidden="true"><Spiral /><Planet kind="ringed" /><Planet kind="moon" /></div>
        <div className="galaxy-profile">
          <Avatar profile={profile} lang={lang} />
          <div className="galaxy-bio">
            <div data-hero-item>{headline}</div>
            <div data-hero-item>{tagline}</div>
            {pills}
            <div data-hero-item>{about}</div>
          </div>
        </div>
      </header>
    )
  }

  if (template.hero === 'origami') {
    return (
      <header className="fold-cover">
        <div className="fold-bio">
          <Avatar profile={profile} lang={lang} />
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
        <FoldStage lang={lang} />
      </header>
    )
  }

  if (template.hero === 'postcard') {
    return (
      <header className="postcard-sheet">
        <div className="postcard-message">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          <div data-hero-item>{about}</div>
          {pills}
        </div>
        <div className="postcard-address">
          <div className="postcard-stamp"><Avatar profile={profile} lang={lang} /></div>
          <Postmark />
        </div>
      </header>
    )
  }

  if (template.hero === 'tape') {
    // كاسيت: a cassette with the name on its label, reels turning, an
    // equaliser beneath, and the portrait stuck on like a sticker.
    return (
      <header className={cn(glass, 'tilt tape-hero')} data-tilt>
        <div className="tape-stage">
          <div className="tape-case">
            <Cassette label={name?.text ?? ''} side={lang === 'ar' ? 'SIDE A · 90' : 'SIDE A · 90'} />
          </div>
          <div className="tape-sticker">
            <Avatar profile={profile} lang={lang} />
          </div>
          <div className="tape-eq" aria-hidden="true">
            {Array.from({ length: 16 }, (_, n) => (
              <span key={n} />
            ))}
          </div>
        </div>
        <div className="tape-text">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'heart') {
    // إيمان: a heart of light that beats, rings leaving it on each beat, rays
    // turning, motes rising into it — and the portrait at its centre.
    return (
      <header className={cn(glass, 'tilt heart-hero')} data-tilt>
        <div className="heart-stage">
          <RadiantHeart />
          <span className="heart-ring" data-ring="1" aria-hidden="true" />
          <span className="heart-ring" data-ring="2" aria-hidden="true" />
          <span className="heart-ring" data-ring="3" aria-hidden="true" />
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className="heart-mote" aria-hidden="true" />
          ))}
          <div className="heart-portrait">
            <Avatar profile={profile} lang={lang} />
          </div>
        </div>
        <div className="heart-body">
          <div data-hero-item>{headline}</div>
          <div data-hero-item>{tagline}</div>
          {pills}
          <div data-hero-item>{about}</div>
        </div>
      </header>
    )
  }

  if (template.hero === 'stacked') {
    // Two columns that read as one sentence: who they are on the start side,
    // what they are about on the end side, with the hero mark between them so
    // the art sits inside the thought rather than beside it.
    const art = template.media?.hero
    return (
      <header className={cn(glass, 'tilt p-7 md:p-10')} data-tilt>
        <div className="grid gap-7 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] xl:items-center xl:gap-12">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-5">
              <Avatar profile={profile} lang={lang} />
              <div data-hero-item className="min-w-0 flex-1">
                {headline}
              </div>
            </div>
            <div data-hero-item>{tagline}</div>
            {pills}
          </div>
          <div className="flex items-center gap-6">
            {/* Hidden below lg rather than stacked: on a phone the card is the
                student's name, and a display:none LottieMark is never fetched. */}
            {art ? <LottieMark src={art} className="hidden size-36 shrink-0 lg:block xl:size-44" /> : null}
            <div data-hero-item className="min-w-0">
              {about}
            </div>
          </div>
        </div>
      </header>
    )
  }

  // editorial — no glass panel at all; the type is the design. The avatar is
  // a byline portrait beside the name, and the art sits on a paper disc in
  // the far column like a magazine spot illustration.
  const editorialArt = template.media?.hero
  return (
    <header className="border-b border-[var(--nq-border)] pb-8">
      <div className="grid gap-8 xl:grid-cols-[1.2fr_1fr] xl:items-center xl:gap-12">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Avatar profile={profile} lang={lang} />
            <div data-hero-item className="min-w-0 flex-1">
              {headline}
            </div>
          </div>
          <div data-hero-item className="border-s-2 border-[var(--nq-accent)] ps-4">
            {tagline}
          </div>
          <div data-hero-item className="measure leading-[1.9]">
            {about}
          </div>
          {pills}
        </div>
        {editorialArt ? (
          <div data-hero-item className="ink-paper mx-auto xl:ms-auto xl:me-0">
            {/* The source frame is mostly empty margin around the quill, so the
                art box is oversized and the disc clips it. The canvas renders
                at full resolution and is only cropped, never upscaled. */}
            <LottieMark src={editorialArt} className="ink-paper-art" />
          </div>
        ) : null}
      </div>
    </header>
  )
}

/* ── Project cards ─────────────────────────────────────────────────────────
   Course work IS the work: it is shown first and labelled honestly, never
   hidden behind a "personal projects" hierarchy.
   ────────────────────────────────────────────────────────────────────────── */

function ProjectItem({
  project,
  lang,
  shape,
  index,
}: {
  project: Profile['sections']['projects'][number]
  lang: Lang
  shape: Template['card']
  /** Position in the list, for the numbered ledger margin. */
  index: number
}) {
  const body = <ProjectBody project={project} lang={lang} />

  if (shape === 'list') {
    return (
      <li>{body}</li>
    )
  }
  if (shape === 'chrome') {
    // A polished steel bezel, one sheen across it on hover.
    return <li className="chrome-card">{body}</li>
  }
  if (shape === 'envelope') return <li className="postcard-envelope">{body}</li>
  if (shape === 'pleat') return <li className="fold-project">{body}</li>
  if (shape === 'exposure') return <li className="galaxy-project">{body}</li>

  if (shape === 'vhs') {
    // A tape box: split neon edge, scanlines, a tracking bar on hover.
    return <li className="vhs-card">{body}</li>
  }
  if (shape === 'halo') {
    // A quiet card with one point of light in its corner.
    return <li className="halo-card">{body}</li>
  }
  if (shape === 'brief') {
    // A briefing note: numbered in the margin the way an agenda is, because a
    // list of work shown to a client is an agenda.
    return (
      <li className="brief" data-n={index + 1}>
        {body}
      </li>
    )
  }
  if (shape === 'poster') {
    // A playbill. Each one carries a different craft's mark, so a list of
    // projects reads as a programme rather than as a stack of boxes.
    return (
      <li className="poster">
        <span className="poster-mark" aria-hidden="true">
          <ArtMarkAt index={index} />
        </span>
        {body}
      </li>
    )
  }
  if (shape === 'legend') {
    // An entry in a map legend: a key mark in the margin and the reading
    // beside it, on a plain sheet with a ruled edge.
    return <li className="legend">{body}</li>
  }
  if (shape === 'marquee') {
    // A lit sign: the panel is dark and the light is along its top edge, the
    // way a marquee throws light down over what it is announcing.
    return <li className="marquee">{body}</li>
  }
  if (shape === 'inlay') {
    // A panel of wood with one brass line let into its start edge — inlay, the
    // way a real screen is finished. No border anywhere else.
    return <li className="inlay">{body}</li>
  }
  if (shape === 'slat') {
    // Wide and short, like a slat of a shutter — white paper lying on the sky
    // rather than a panel cut into it. The shadow is what sells the float, so
    // it is the one thing here that is not subtle.
    return <li className="slat">{body}</li>
  }
  if (shape === 'petal') {
    // Three corners rounded and one cut square — a petal, and a shape that has
    // to flip with the language, so the sharp corner is a logical one.
    return <li className="petal-card">{body}</li>
  }
  if (shape === 'live') {
    // A dead wire until the pointer reaches it, and then the whole border
    // goes live.
    return <li className="live-card">{body}</li>
  }
  if (shape === 'ping') {
    // Each entry carries a signal indicator in its margin — a lit node that
    // sends one ring outward when the pointer reaches it.
    return <li className="ping-card">{body}</li>
  }
  if (shape === 'ember') {
    // Lit from below rather than above: a coal, not a stone. The inverse of
    // مُحيط's pebble, and the glow rises when the pointer is on it.
    return <li className="ember-card">{body}</li>
  }
  if (shape === 'cast') {
    // Flat on the wall, throwing one long shadow away from the same sun as
    // everything else on the page.
    return <li className="cast-card">{body}</li>
  }
  if (shape === 'pebble') {
    // Worn smooth and lit from above, the way anything is that has been
    // sitting on a seabed for a while.
    return <li className="pebble-card">{body}</li>
  }
  if (shape === 'block') {
    // A flat rectangle with a bar down its start edge. No radius, no shadow:
    // on this template depth is expressed by the grid, not by lifting things
    // off it.
    return <li className="block-card">{body}</li>
  }
  if (shape === 'carved') {
    // Cut into the stone rather than laid on it: the top inner edge sits in
    // shadow and the bottom one catches the light, which is the exact inverse
    // of a raised panel (effects.css).
    return <li className="carved-card">{body}</li>
  }
  if (shape === 'float') {
    // No panel at all: an entry separated from the next by a hairline and a
    // lot of air, lifting a little when the pointer is on it.
    return <li className="float-card">{body}</li>
  }
  if (shape === 'lume') {
    // A tile lit along its top edge, the way a card catches light from a star
    // above it. The glow itself is a pseudo-element (effects.css).
    return <li className="lume-card glass-subtle rounded-[var(--nq-radius-md)] p-5">{body}</li>
  }
  if (shape === 'branch') {
    // Each project is a bud on a stem that runs down the section. The stem and
    // the bud are both pseudo-elements (effects.css), so the markup stays a
    // plain list item and the screen reader hears nothing decorative.
    return <li className="branch-node">{body}</li>
  }
  if (shape === 'ledger') {
    // A ruled ledger: each project is a row under a hairline, numbered in the
    // margin the way an index is. The number is rendered, not a CSS counter,
    // so it follows the page's numerals (٠١ in Arabic, 01 in English).
    return (
      <li className="ledger-row">
        <span className="ledger-num" aria-hidden="true">
          {formatNumber(index + 1, lang, { useGrouping: false, minimumIntegerDigits: 2 })}
        </span>
        <div className="min-w-0">{body}</div>
      </li>
    )
  }
  if (shape === 'tile') {
    return (
      <li className="glass-subtle glass-hover sweep rounded-[var(--nq-radius-md)] p-5">{body}</li>
    )
  }
  return (
    <li className="rounded-[var(--nq-radius-md)] border border-[var(--nq-border)] p-5">{body}</li>
  )
}

/* ── Link icons ────────────────────────────────────────────────────────────── */


/* ── Sections ──────────────────────────────────────────────────────────────── */

type RenderProps = { profile: Profile; template: Template; lang: Lang }

/** Every section carries `sec-{key}`, so the site nav can link to it. */
function Section(props: RenderProps & { which: SectionKey }) {
  const el = SectionBody(props)
  if (el && props.template.background === 'galaxy') {
    return cloneElement(el, { id: "sec-" + props.which, art: <Planet kind={props.which} />, artSide: 'start' })
  }
  return el ? cloneElement(el, { id: `sec-${props.which}` }) : null
}

function SectionBody({ which, profile, template, lang }: RenderProps & { which: SectionKey }) {
  const s = profile.sections
  const glass = template.glass
  const bento = template.layout === 'bento'
  const span = bento ? sectionSpan(which, profile) : 1

  switch (which) {
    case 'projects':
      return (
        <SectionShell
          title={t('projects', lang)}
          glass={glass}
          span={span}
          stacked={bento}
          art={
            // The same team illustration in every template — it lives in the
            // heading column, which sits empty beside the grid at full width.
            // Vector, 17.6 KB, lazy, reduced-motion aware like every LottieMark.
            <LottieMark
              src={PROJECTS_ART}
              data-art="1"
              className="mt-4 aspect-[4/3] w-full max-w-56 lg:max-w-none"
            />
          }
        >
          <ProjectsFilter projects={s.projects} lang={lang}>
            {(visible) => (
              <ul
                className={
                  template.card === 'ledger'
                    ? 'ledger'
                    : template.card === 'branch'
                      ? 'branch'
                      : template.card === 'float'
                        ? 'floats'
                        : template.card === 'list'
                          ? 'auto-cols-lg'
                          : 'auto-cols'
                }
              >
                {visible.map((p, i) => (
                  <ProjectItem key={p.id} project={p} lang={lang} shape={template.card} index={i} />
                ))}
              </ul>
            )}
          </ProjectsFilter>
        </SectionShell>
      )

    case 'volunteering':
      // Leadership and teaching, not a footnote.
      return (
        <SectionShell title={t('volunteering', lang)} glass={glass} span={span} stacked={bento}>
          <ul className="auto-cols-lg">
            {s.volunteering.map((v) => (
              <li key={v.id}>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <Txt value={v.role} lang={lang} as="h3" className="text-lg font-bold" />
                  <span className="text-[var(--nq-muted-foreground)]">—</span>
                  <Txt value={v.organization} lang={lang} className="text-[var(--nq-muted-foreground)]" />
                </div>
                <DateRange from={v.from} to={v.to} lang={lang} />
                <Txt value={v.impact} lang={lang} as="p" className="measure mt-2" />
              </li>
            ))}
          </ul>
        </SectionShell>
      )

    case 'activities':
      return (
        <SectionShell
          title={t('activities', lang)}
          glass={glass}
          span={span}
          stacked={bento}
          artSide="end"
          art={
            <LottieMark
              src={ACTIVITIES_ART}
              data-art="1"
              className="aspect-square w-full max-w-36 lg:max-w-44"
            />
          }
        >
          <ul className="auto-cols">
            {s.activities.map((a) => (
              <li key={a.id}>
                <Txt value={a.title} lang={lang} as="h3" className="font-bold" />
                <Txt
                  value={a.detail}
                  lang={lang}
                  as="p"
                  className="text-[var(--nq-muted-foreground)]"
                />
              </li>
            ))}
          </ul>
        </SectionShell>
      )

    case 'experience':
      return (
        <SectionShell title={t('experience', lang)} glass={glass} span={span} stacked={bento} wide>
          {/* Summary, career skyline (3D or bars) and timeline (experience.tsx). */}
          <ExperienceTimeline jobs={s.experience} lang={lang} />
        </SectionShell>
      )

    case 'education': {
      const e = s.education!
      return (
        <SectionShell
          title={t('education', lang)}
          glass={glass}
          span={span}
          stacked={bento}
          wide
          artSide="end"
          art={
            // A single object rather than a scene, so it is sized smaller than
            // the projects illustration and kept square.
            <LottieMark
              src={EDUCATION_ART}
              data-art="1"
              className="aspect-square w-full max-w-36 lg:max-w-44"
            />
          }
        >
          <EducationBody edu={e} lang={lang} />
        </SectionShell>
      )
    }

    case 'skills':
      return (
        <SectionShell
          title={t('skills', lang)}
          glass={glass}
          span={span}
          stacked={bento}
          wide
          artSide="end"
          art={
            <LottieMark
              src={SKILLS_ART}
              data-art="1"
              className="aspect-square w-full max-w-36 lg:max-w-44"
            />
          }
        >
          <SkillsBody skills={s.skills} lang={lang} />
        </SectionShell>
      )

    case 'links':
      return (
        <SectionShell
          title={t('links', lang)}
          glass={glass}
          span={span}
          stacked={bento}
          wide
          artSide="end"
          art={
            <LottieMark
              src={CONTACT_ART}
              data-art="1"
              // Landscape source (950x760): a square box letterboxed it into a
              // thin phone. Sized to its own ratio and a touch wider.
              className="aspect-[5/4] w-full max-w-44 lg:max-w-56"
            />
          }
        >
          <ContactBody links={s.links} lang={lang} />
        </SectionShell>
      )
  }
}

/* ── The renderer ──────────────────────────────────────────────────────────── */

/* ── Site nav ──────────────────────────────────────────────────────────────
   The published page's own top bar (owner, 2026-10-01: after publishing there
   was no navbar, only a floating language button that matched nothing). It
   lives INSIDE the template scope, so it takes that template's glass, colours,
   radii and display face: one bar, twenty-five looks. The person's mark and
   name at the start, links to the sections that exist, the two toggles at the
   end; below `lg` the links fold into a menu.
   ────────────────────────────────────────────────────────────────────────── */

const NAV_SECTIONS: SectionKey[] = ['projects', 'experience', 'volunteering', 'activities', 'education', 'skills', 'links']

const NAV_ICON: Record<SectionKey, typeof Briefcase> = {
  projects: FolderKanban,
  experience: Briefcase,
  volunteering: HeartHandshake,
  activities: Trophy,
  education: GraduationCap,
  skills: Sparkles,
  links: Mail,
}

/* Second pass (owner, 2026-10-04: «بيسك وما فيها حركات والاشياء مش بالنص»):
   a floating three-zone bar — the person at the start, the links in the TRUE
   centre (a 1fr/auto/1fr grid, so the middle never drifts with the name's
   length), the tools at the end. A pill glides under whichever link is
   hovered or being read (scroll-spy); a gradient runs round the rim; the
   portrait has a turning ring of light; the bar drops in on load, tightens
   once the page scrolls, and draws a reading-progress line along its foot.
   Below `lg` the links fold into a panel that slides down, the burger
   morphing into a cross. Everything that moves is transform or opacity. */
function SiteNav({
  profile,
  template,
  lang,
  sections,
  sticky,
}: RenderProps & { sections: SectionKey[]; sticky: boolean }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<SectionKey | null>(null)
  const [hover, setHover] = useState<SectionKey | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [tick, setTick] = useState(0)
  const headerRef = useRef<HTMLElement>(null)
  const linksRef = useRef<HTMLElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  // After a click the chosen link holds while the page scrolls to it.
  const lockUntil = useRef(0)
  const name = resolveField(profile.fields.fullName, lang)?.text ?? ''
  const links = NAV_SECTIONS.filter((k) => sections.includes(k))
  const linksKey = links.join(',')
  const glass = GLASS[template.glass]
  const navLabel = lang === 'ar' ? 'أقسام الصفحة' : 'Page sections'

  // Which section is being read. One decision, called from both the scroll
  // handler and the observer so neither overwrites the other:
  //   - a link was just clicked → it holds while the page scrolls to it;
  //   - above the first section → nothing;
  //   - at the very bottom → the last section (the last ones can never rise
  //     into the band);
  //   - otherwise → the topmost section inside a band ~a third of the way
  //     down. The observer reports only CHANGES, so the band's contents are
  //     kept in a set; reading the changed entries alone lit «نشاطات» while
  //     «خبرة عملية» filled the screen.
  const inBand = useRef(new Set<Element>())
  const decide = useCallback(() => {
    if (Date.now() < lockUntil.current) return
    const all = [...document.querySelectorAll<HTMLElement>('section[id^="sec-"]')]
    if (!all.length) return
    if (all[0].getBoundingClientRect().top > window.innerHeight * 0.4) return setActive(null)
    const max = document.documentElement.scrollHeight - window.innerHeight
    if (max > 0 && window.scrollY >= max - 2) return setActive(all[all.length - 1].id.slice(4) as SectionKey)
    const top = all.find((el) => inBand.current.has(el))
    if (top) setActive(top.id.slice(4) as SectionKey)
  }, [])

  // Scroll: the progress line, the tightened state, the reading position.
  useEffect(() => {
    let raf = 0
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        headerRef.current?.style.setProperty('--nav-progress', (max > 0 ? window.scrollY / max : 0).toFixed(4))
        setScrolled(window.scrollY > 24)
        decide()
      })
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => {
      window.removeEventListener('scroll', read)
      cancelAnimationFrame(raf)
    }
  }, [decide])

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('section[id^="sec-"]')]
    if (!els.length) return
    const band = inBand.current
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) band.add(e.target)
          else band.delete(e.target)
        }
        decide()
      },
      { rootMargin: '-30% 0px -60% 0px' }
    )
    els.forEach((e) => io.observe(e))
    return () => {
      io.disconnect()
      band.clear()
    }
  }, [linksKey, decide])

  // Re-measure the pill on resize and when fonts settle.
  useEffect(() => {
    const bump = () => setTick((n) => n + 1)
    window.addEventListener('resize', bump)
    document.fonts?.ready.then(bump).catch(() => {})
    return () => window.removeEventListener('resize', bump)
  }, [])

  // The gliding pill. Measured from the edge the text starts at, so it lands
  // under the right word in both directions.
  const target = hover ?? active
  useEffect(() => {
    const pill = pillRef.current
    const box = linksRef.current
    if (!pill || !box) return
    const el = target ? box.querySelector<HTMLElement>(`[data-k="${target}"]`) : null
    if (!el) {
      pill.style.opacity = '0'
      return
    }
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const rtl = getComputedStyle(box).direction === 'rtl'
    const x = rtl ? r.right - b.right : r.left - b.left
    pill.style.inlineSize = `${r.width}px`
    pill.style.transform = `translateX(${x}px)`
    pill.style.opacity = '1'
  }, [target, lang, tick, scrolled])

  // Escape closes the panel.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const linkItems = (inPanel: boolean) =>
    links.map((k, i) => {
      const Icon = NAV_ICON[k]
      return (
        <a
          key={k}
          href={`#sec-${k}`}
          data-k={inPanel ? undefined : k}
          className={cn('site-nav-link', active === k && 'is-active')}
          aria-current={active === k ? 'location' : undefined}
          style={{ ['--i' as string]: i }}
          onMouseEnter={inPanel ? undefined : () => setHover(k)}
          onFocus={inPanel ? undefined : () => setHover(k)}
          onBlur={inPanel ? undefined : () => setHover(null)}
          onClick={() => {
            setActive(k)
            lockUntil.current = Date.now() + 1200
            if (inPanel) setOpen(false)
          }}
        >
          <Icon size={16} aria-hidden="true" className="site-nav-icon" />
          <span>{t(k, lang)}</span>
        </a>
      )
    })

  return (
    <header
      ref={headerRef}
      className={cn('site-nav', sticky && 'is-sticky', scrolled && sticky && 'is-scrolled', open && 'is-open')}
    >
      <div className="site-nav-wrap">
        <div className={cn(glass, 'site-nav-bar')}>
          <a href="#top" className="site-nav-brand" aria-label={name}>
            <span className="site-nav-mark" aria-hidden="true">
              <span className="site-nav-ring" />
              <span className="site-nav-face">
                {profile.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element -- the student's own photo
                  <img src={profile.avatar} alt="" />
                ) : (
                  initialsOf(name)
                )}
              </span>
            </span>
            <span className="site-nav-name" style={{ fontFamily: 'var(--font-display)' }}>
              {name}
            </span>
          </a>

          <nav
            ref={linksRef}
            aria-label={navLabel}
            className="site-nav-links"
            onMouseLeave={() => setHover(null)}
          >
            <span ref={pillRef} className="site-nav-pill" aria-hidden="true" />
            {linkItems(false)}
          </nav>

          <div className="site-nav-tools">
            <LangToggle compact />
            <ThemeToggle />
            {links.length ? (
              <button
                type="button"
                className="site-nav-menu"
                aria-expanded={open}
                aria-controls="site-nav-panel"
                aria-label={lang === 'ar' ? (open ? 'إغلاق القائمة' : 'القائمة') : open ? 'Close menu' : 'Menu'}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="site-nav-burger" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            ) : null}
          </div>

          {sticky ? <span className="site-nav-progress" aria-hidden="true" /> : null}
        </div>

        <nav
          id="site-nav-panel"
          aria-label={navLabel}
          className={cn(glass, 'site-nav-panel')}
          aria-hidden={!open}
          inert={!open}
        >
          {linkItems(true)}
        </nav>
      </div>
    </header>
  )
}

export function TemplateRenderer({
  profile,
  template,
  lang,
  preview = false,
  nav,
}: RenderProps & {
  preview?: boolean
  /** The site's own top bar: sticky on the live page, static inside builder
   *  chrome (which is already sticky), absent in thumbnails. */
  nav?: 'sticky' | 'static'
}) {
  const scope = useRef<HTMLDivElement>(null)
  useTilt(scope)
  const sectionsRef = useRef<HTMLDivElement>(null)
  useMasonry(sectionsRef, template.layout === 'bento')

  // The single gate: only sections that actually have content, in template
  // order. Nothing downstream can render an empty section.
  const sections = visibleSections(profile, template.order)
  // Education and contact share a row at the foot of the page — unless the
  // template is study-first (order B), where education is the point and stays
  // at the top at full width. Pairing would have dragged it down to contact.
  const pairable =
    SECTION_ORDERS[template.order][0] !== 'education' &&
    sections.includes('education') &&
    sections.includes('links')

  return (
    <div
      ref={scope}
      id="top"
      className="tpl"
      data-template={template.id}
      data-motion-sig={template.motion}
      // A covering scene reaches the footer, which is the one piece of text
      // with no card under it. Exposing the fit lets one rule protect every
      // template that uses one (effects.css) instead of each finding out.
      data-bg-fit={template.media?.backgroundFit}
      data-preview={preview ? 'true' : undefined}
    >
      {template.background === 'galaxy' ? <SpaceSky lang={lang} /> : <Background template={template} />}
      <RevealObserver scope={scope} />

      {template.media?.corner ? (
        <LottieMark
          src={template.media.corner}
          className="pointer-events-none absolute z-10"
          style={{
            inlineSize: 'clamp(6rem, 12vw, 11rem)',
            aspectRatio: '1',
            insetBlockStart: 0,
            insetInlineEnd: 0,
          }}
        />
      ) : null}

      {/* The backdrop is fixed to the viewport, not to the page: it keeps
          falling in place while the visitor scrolls, and each tile only ever
          has to cover one screen instead of the whole document. */}
      {template.media?.background ? (
        <div
          className="tpl-screen-art"
          data-fit={template.media.backgroundFit ?? 'tile'}
          aria-hidden="true"
        >
          {template.media.backgroundFit === 'cover' ? (
            // One wide scene covering the viewport — a landscape, not a loop
            // to repeat. Cropped by `cover`, never stretched.
            <LottieMark src={template.media.background} className="tpl-screen-cover" fit="cover" />
          ) : template.media.backgroundFit === 'band' ? (
            // One wide strip along the foot of the viewport: the page grows
            // out of it. Sized by its own aspect ratio in CSS, never stretched.
            <LottieMark src={template.media.background} className="tpl-screen-band" />
          ) : (
            [0, 1, 2].map((i) => (
              <LottieMark
                key={i}
                src={template.media!.background!}
                className={cn('tpl-screen-tile', i > 0 && 'tpl-screen-tile-extra')}
              />
            ))
          )}
        </div>
      ) : null}

      {/* Full-screen width. Line length is protected inside each section by
          `auto-cols` and `measure`, not by squeezing the page into a column. */}
      {nav ? (
        <SiteNav profile={profile} template={template} lang={lang} sections={sections} sticky={nav === 'sticky'} />
      ) : null}

      <div className={cn('tpl-content container-wide pb-10 md:pb-16', nav ? 'pt-4 md:pt-8' : 'pt-10 md:pt-16')}>
        <Hero profile={profile} template={template} lang={lang} />

        {/* Bento: the sections sit beside each other rather than in one column.
            Empty sections are still dropped upstream, and `grid-auto-flow: dense`
            closes the gap they would otherwise leave. */}
        <div
          ref={sectionsRef}
          className={cn(
            // `sections` is a stable hook: ورقة opens the gaps up so the desk
            // shows between its sheets.
            'sections mt-6 md:mt-8',
            template.layout === 'bento' ? 'bento' : 'space-y-6 md:space-y-8'
          )}
        >
          {sections.map((key) => {
            // Education and contact share one row, each half the width. The
            // pair is rendered where contact would have been, so education
            // moves down to meet it; if either is missing the other keeps its
            // own place at full width. Bento layouts keep their own packing.
            if (template.layout === 'stack' && pairable) {
              if (key === 'education') return null
              if (key === 'links') {
                return (
                  <div key="education+links" className="grid gap-6 md:gap-8 lg:grid-cols-2">
                    <Section which="education" profile={profile} template={template} lang={lang} />
                    <Section which="links" profile={profile} template={template} lang={lang} />
                  </div>
                )
              }
            }
            return (
              <Section key={key} which={key} profile={profile} template={template} lang={lang} />
            )
          })}
        </div>

        {/* The footer carries the free-plan credit and nothing else. There was
            a «report this page» link here; it pointed at a /report route that
            was never built, and the owner asked for it gone. Reporting still
            exists server-side (POST /api/report) for whatever moderation
            surface replaces it. */}
        {profile.plan === 'free' ? (
          <footer className="text-[var(--nq-muted-foreground)] mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-[var(--nq-border)] pt-6 text-sm">
            <a href="/" className="min-h-11 underline underline-offset-4">
              {t('builtWith', lang)}
            </a>
          </footer>
        ) : null}
      </div>
    </div>
  )
}
