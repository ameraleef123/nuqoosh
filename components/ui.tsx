import type { CSSProperties, ReactNode, ElementType, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/* ── Mesh background ───────────────────────────────────────────────────────
   Layer depth: background mesh → floating orbs → glass cards → content.
   Glass needs something to refract; a flat grey behind glass is failed glass.
   Orbs animate transform only, 24–36s, and pause when the tab is hidden.
   Server component: zero client JS.
   ────────────────────────────────────────────────────────────────────────── */

export function Mesh() {
  return (
    <div className="mesh" aria-hidden="true">
      <div
        className="orb"
        data-orb="1"
        style={{
          background: 'var(--orb-1)',
          inlineSize: '46vmax',
          blockSize: '46vmax',
          insetInlineStart: '-10vmax',
          insetBlockStart: '-12vmax',
          ['--orb-duration' as string]: '32s',
          ['--orb-dx' as string]: '8%',
          ['--orb-dy' as string]: '6%',
        }}
      />
      <div
        className="orb"
        data-orb="2"
        style={{
          background: 'var(--orb-2)',
          inlineSize: '38vmax',
          blockSize: '38vmax',
          insetInlineEnd: '-8vmax',
          insetBlockStart: '10vmax',
          ['--orb-duration' as string]: '28s',
          ['--orb-dx' as string]: '-6%',
          ['--orb-dy' as string]: '10%',
        }}
      />
      <div
        className="orb"
        data-orb="3"
        style={{
          background: 'var(--orb-3)',
          inlineSize: '42vmax',
          blockSize: '42vmax',
          insetInlineStart: '20vmax',
          insetBlockEnd: '-18vmax',
          ['--orb-duration' as string]: '36s',
          ['--orb-dx' as string]: '5%',
          ['--orb-dy' as string]: '-8%',
        }}
      />
      <div
        className="orb"
        data-orb="4"
        style={{
          background: 'var(--orb-4)',
          inlineSize: '30vmax',
          blockSize: '30vmax',
          insetInlineEnd: '12vmax',
          insetBlockEnd: '-6vmax',
          ['--orb-duration' as string]: '30s',
          ['--orb-dx' as string]: '-7%',
          ['--orb-dy' as string]: '-5%',
        }}
      />
      {/* Colour chapters, crossfaded by the scroll timeline (globals.css). */}
      <div className="mesh-ch" data-ch="2" />
      <div className="mesh-ch" data-ch="3" />
      <div className="mesh-ch" data-ch="4" />
    </div>
  )
}

/* ── Glass surface ─────────────────────────────────────────────────────────
   Three intensities, all with a solid-colour @supports fallback (globals.css).
   ────────────────────────────────────────────────────────────────────────── */

type GlassProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
  intensity?: 'subtle' | 'default' | 'strong'
  hover?: boolean
  children?: ReactNode
}

export function Glass({
  as: Tag = 'div',
  intensity = 'default',
  hover = false,
  className,
  children,
  ...rest
}: GlassProps) {
  const base =
    intensity === 'subtle' ? 'glass-subtle' : intensity === 'strong' ? 'glass-strong' : 'glass'
  return (
    <Tag className={cn(base, hover && 'glass-hover', className)} {...rest}>
      {children}
    </Tag>
  )
}

/* ── Wordmark ──────────────────────────────────────────────────────────────
   نُقوش in calligraphic Naskh. Arabic-first at first glance: the Latin label is
   secondary and optional. currentColor makes it work in both themes from one
   asset, so there is no light/dark asset to keep in sync.

   TODO(before launch): outline the glyphs to <path> and drop the Amiri webfont
   (MASTER.md §2.1). Rendering <text> is correct but ties the mark to a font load.
   ────────────────────────────────────────────────────────────────────────── */

export function Wordmark({
  className,
  withLatin = false,
  title = 'نُقوش',
}: {
  className?: string
  withLatin?: boolean
  title?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {/* The brand mark: the owner's logo (public/brand), a ن in carved rings.
          It is a picture, so the word beside it stays the accessible name. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- a 6 KB static mark; next/image adds nothing here */}
      <img
        src="/brand/nuqush-logo-160.webp"
        alt=""
        aria-hidden="true"
        width={40}
        height={40}
        className="block size-10 shrink-0 rounded-[11px] shadow-[0_2px_10px_rgba(240,104,62,0.35)]"
      />
      {/* The word follows the page language (owner, 2026-10-04: «اللوجو ما
          بترجم»). Both are rendered and CSS shows the one matching <html lang>,
          so the server HTML is right on first paint with no flicker. */}
      <svg
        viewBox="0 0 160 64"
        role="img"
        aria-label={title}
        className="wordmark-ar block h-9 w-auto"
        style={{ color: 'currentColor' }}
      >
        <text
          x="80"
          y="46"
          textAnchor="middle"
          fill="currentColor"
          style={{
            fontFamily: 'var(--font-amiri), serif',
            fontSize: '44px',
            fontWeight: 700,
            direction: 'rtl',
          }}
        >
          نُقوش
        </text>
      </svg>
      <span lang="en" dir="ltr" className="wordmark-en text-[1.375rem] font-extrabold tracking-[-0.01em]">
        Nuqoosh
      </span>
      {withLatin ? (
        <span
          lang="en"
          dir="ltr"
          // Hidden on phones: beside the mark, the word and two toggles it
          // pushed a 360px header past the screen edge.
          className="wordmark-latin hidden text-[0.6875rem] uppercase tracking-[0.18em] opacity-60 sm:inline"
        >
          Nuqoosh
        </span>
      ) : null}
    </span>
  )
}

/* ── Section heading with the logical accent hairline ─────────────────────── */

export function SectionHeading({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <h2 className={cn('heading-rule text-2xl', className)}>{children}</h2>
}

/* ── Reveal wrapper ────────────────────────────────────────────────────────
   Server component. It only stamps `data-reveal`; MotionProvider picks the
   element up and animates it. With JS off or reduced motion, the CSS guard
   never applies, so the content is simply visible.
   ────────────────────────────────────────────────────────────────────────── */

export function Reveal({
  children,
  className,
  style,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  as?: ElementType
}) {
  return (
    <Tag data-reveal className={className} style={style}>
      {children}
    </Tag>
  )
}
