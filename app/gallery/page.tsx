'use client'

/**
 * Template gallery — `/gallery`.
 *
 * The visitor picks a feeling, not a layout number. Each built template gets a
 * full-bleed band painted in its own background system, so the page itself is
 * the argument: you scroll through moods rather than thumbnails.
 *
 * Every band previews the owner's own CV (fixtures/full.json) — a real person
 * who agreed to be shown, so no invented name appears on a public page. The
 * with/without-experience switch and the "planned templates" list were removed
 * at the owner's request (2026-10-01), and so was every free/paid label: there
 * is no free tier. Copy is Modern Standard Arabic, for the whole Arab world.
 */

import { useRef } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, Languages, Moon, Sparkles } from 'lucide-react'
import { TemplateThumb } from '@/components/templates/thumbnail'
import { RevealObserver, useTilt } from '@/components/templates/renderer'
import { LangToggle, ThemeToggle } from '@/components/toggles'
import { useLang } from '@/components/providers'
import { Mesh, Wordmark } from '@/components/ui'
import { LivingIndex } from '@/components/living-index'
import { Cards3D } from '@/components/three/cards-3d'
import { fixtures } from '@/lib/fixtures'
import { formatNumber } from '@/lib/i18n'
import { templateMood, templateName, TEMPLATES, type Template } from '@/lib/templates'

/* Every string in both languages (2026-10-04): the toggle used to flip the page
   to left-to-right while the words stayed Arabic. */
const G = {
  ar: {
    home: 'نُقوش — الصفحة الرئيسية',
    create: 'أنشئ موقعك',
    number: (n: string) => `القالب ${n}`,
    lean: { light: 'يميل إلى الفاتح', dark: 'يميل إلى الداكن' },
    both: 'يدعم الوضعين',
    preview: 'معاينة كاملة',
    start: 'ابدأ بهذا القالب',
    eyebrow: 'معرض القوالب',
    title: ['اختر القالب الذي ', 'يشبهك'],
    lede: (n: string) =>
      `${n} قالبًا، لكلٍّ منها اسمٌ وشخصيةٌ وحركةٌ خاصة. تُعرض جميعها هنا بسيرةٍ ذاتية حقيقية، فما تراه هو ما سيظهر به موقعك تمامًا.`,
    facts: ['عربي وإنجليزي في كلّ قالب', 'وضعٌ فاتح وآخر داكن', 'معاينة كاملة قبل الاختيار'],
    index: 'فهرس القوالب',
    closeTitle: 'وجدتَ قالبك؟',
    closeLede:
      'ارفع سيرتك الذاتية، وراجع ما استخرجناه منها، ثم انشر موقعك برابطٍ يحمل اسمك. ويمكنك تغيير القالب في أيّ وقت.',
    closeCta: 'أنشئ موقعك الآن',
    footer: 'نُقوش — مواقع شخصية لكلّ العالم .',
  },
  en: {
    home: 'Nuqoosh — home',
    create: 'Create your site',
    number: (n: string) => `Template ${n}`,
    lean: { light: 'Leans light', dark: 'Leans dark' },
    both: 'Supports both modes',
    preview: 'Full preview',
    start: 'Start with this template',
    eyebrow: 'Template gallery',
    title: ['Choose the template that ', 'feels like you'],
    lede: (n: string) =>
      `${n} templates, each with its own name, character and motion. All of them are shown here with a real CV, so what you see is exactly how your site will look.`,
    facts: ['Arabic and English in every template', 'A light mode and a dark mode', 'A full preview before you choose'],
    index: 'Template index',
    closeTitle: 'Found your template?',
    closeLede:
      'Upload your CV, review what we found in it, then publish your site on a link with your name. You can change the template at any time.',
    closeCta: 'Create your site now',
    footer: 'Nuqoosh — personal websites , for the whole world.',
  },
} as const

/* ── One full-width band per template ──────────────────────────────────────
   The band carries `data-template`, so every token, font, glass value and
   background inside it comes from that template rather than from the gallery
   chrome. `data-motion-sig` gives it that template's depth character.
   ────────────────────────────────────────────────────────────────────────── */

function TemplateBand({
  template,
  index,
  lang,
}: {
  template: Template
  index: number
  lang: ReturnType<typeof useLang>['lang']
}) {
  const profile = { ...fixtures.full, templateId: template.id }
  const g = G[lang]

  return (
    <section
      id={`tpl-${template.id}`}
      className="tpl scroll-mt-20 overflow-hidden"
      data-template={template.id}
      data-motion-sig={template.motion}
      data-preview="true"
      aria-labelledby={`tpl-${template.id}-name`}
    >
      <div className="tpl-bg sa-parallax" data-bg={template.background} aria-hidden="true">
        {template.background === 'dawn' ? <span className="tpl-sky" /> : null}
        <span
          className="orb"
          data-orb="1"
          style={{
            inlineSize: '55%',
            blockSize: '170%',
            insetInlineStart: '-12%',
            insetBlockStart: '-35%',
            ['--orb-duration' as string]: '30s',
          }}
        />
        <span
          className="orb"
          data-orb="2"
          style={{
            inlineSize: '45%',
            blockSize: '150%',
            insetInlineEnd: '-10%',
            insetBlockStart: '-25%',
            ['--orb-duration' as string]: '26s',
          }}
        />
        <span
          className="orb"
          data-orb="3"
          style={{
            inlineSize: '40%',
            blockSize: '130%',
            insetInlineStart: '35%',
            insetBlockEnd: '-45%',
            ['--orb-duration' as string]: '34s',
          }}
        />
      </div>
      <span className="band-veil" aria-hidden="true" />

      <div className="tpl-content sa-3d container-page grid items-center gap-8 py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:py-20">
        <div data-reveal className="sa-slide">
          {/* The meta text sits on the design system's own surface (.glass),
              measured at 6.32:1 at worst across every band and theme. */}
          <div className="glass tilt spot rounded-[var(--nq-radius-lg)] p-6 md:p-8" data-tilt style={{ ['--tilt-max' as string]: 3 }}>
            <p className="text-[var(--nq-muted-foreground)] mb-1 text-sm font-semibold tracking-wide">
              {g.number(formatNumber(index + 1, lang))}
            </p>
            <h2
              id={`tpl-${template.id}-name`}
              className="sa-title font-extrabold leading-tight [overflow-wrap:anywhere]"
              style={{
                fontFamily: lang === 'ar' ? 'var(--font-display)' : undefined,
                fontSize: nameSize(templateName(template, lang)),
              }}
            >
              {templateName(template, lang)}
            </h2>

            <p className="text-[var(--nq-muted-foreground)] mt-2 max-w-md text-lg">{templateMood(template, lang)}</p>

            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--nq-border)] px-3 py-1 text-xs font-medium">
              <Moon size={13} aria-hidden="true" />
              {g.lean[template.lean]}
              <span aria-hidden="true">·</span>
              {g.both}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={`/preview/${template.id}`}
                className="btn-glow inline-flex min-h-11 items-center gap-1.5 rounded-[var(--nq-radius-md)] px-5 font-semibold"
                style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
                data-tilt
              >
                <Eye size={17} aria-hidden="true" />
                {g.preview}
              </Link>
              <Link
                href="/new"
                className="btn-ghost inline-flex min-h-11 items-center gap-1.5 rounded-[var(--nq-radius-md)] border border-[var(--nq-border-strong)] px-5 font-semibold"
                data-tilt
              >
                {g.start}
                <ArrowRight size={17} className="btn-arrow icon-flip" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div data-reveal className="sa-thumb">
          {/* Tilt sits on an inner wrapper so it never fights the reveal's
              own transform. */}
          <div className="tilt glare" data-tilt style={{ ['--tilt-max' as string]: 5 }}>
            <TemplateThumb template={template} profile={profile} lang={lang} variant="wide" />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Display size by name length: «Composition» at the short names' size ran
 *  past its card in English (owner, 2026-10-04). */
function nameSize(name: string): string {
  if (name.length <= 6) return 'clamp(2.5rem, 6vw, 4rem)'
  if (name.length <= 9) return 'clamp(2.25rem, 4.4vw, 3.25rem)'
  return 'clamp(1.9rem, 3.4vw, 2.6rem)'
}

export default function GalleryPage() {
  const { lang } = useLang()
  // The bands' cards start hidden and are revealed as they scroll in. Without
  // an observer of its own the gallery waited for the 3s failsafe on a fresh
  // load, and after a client-side navigation (the failsafe already spent)
  // stayed blank until a reload.
  const mainRef = useRef<HTMLElement>(null)
  // One pointer listener for every band, pill and button: tilt, spotlight,
  // magnetism (hover system in globals.css).
  useTilt(mainRef)
  const g = G[lang]
  const count = formatNumber(TEMPLATES.length, lang)

  return (
    <>
      <Mesh />
      <header className="sticky top-0 z-50 border-b border-[var(--nq-border)] bg-[var(--glass-bg-strong)] backdrop-blur-md">
        <div className="container-page flex min-h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center" aria-label={g.home}>
            <Wordmark />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/new"
              className="btn-glow hidden min-h-11 items-center rounded-[var(--nq-radius-md)] px-4 text-sm font-semibold sm:inline-flex"
              style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
            >
              {g.create}
            </Link>
            <LangToggle compact />
            <ThemeToggle />
          </div>
        </div>
        <span className="sa-progress" aria-hidden="true" />
      </header>

      <main ref={mainRef} className="gal-main overflow-x-clip">
        <RevealObserver scope={mainRef} />
        <div className="container-page">
          {/* The opening: centred title over a huge faded count, the fact
              chips, then the living index below (full-bleed). */}
          <div className="gal-hero sa-gal-head">
            <span className="gal-count" aria-hidden="true">
              {count}
            </span>
            <p
              className="gal-in inline-flex items-center gap-1.5 rounded-full border border-[var(--nq-border)] bg-[var(--glass-bg-subtle)] px-3 py-1 text-sm font-medium"
              style={{ ['--i' as string]: 0 }}
            >
              <Sparkles size={15} aria-hidden="true" style={{ color: 'var(--nq-accent)' }} />
              {g.eyebrow}
            </p>
            <h1
              className="gal-in mx-auto mt-5 max-w-4xl text-[clamp(2.4rem,6vw,4.25rem)] font-extrabold leading-[1.15] text-balance"
              style={{ ['--i' as string]: 1 }}
            >
              {g.title[0]}
              <span className="gal-title-accent">{g.title[1]}</span>
            </h1>
            <p
              className="gal-in text-[var(--nq-muted-foreground)] mx-auto mt-4 max-w-2xl text-lg leading-relaxed"
              style={{ ['--i' as string]: 2 }}
            >
              {g.lede(count)}
            </p>
            <ul className="gal-facts gal-in" style={{ ['--i' as string]: 3 }}>
              <li className="gal-fact">
                <Languages size={16} aria-hidden="true" />
                {g.facts[0]}
              </li>
              <li className="gal-fact">
                <Moon size={16} aria-hidden="true" />
                {g.facts[1]}
              </li>
              <li className="gal-fact">
                <Eye size={16} aria-hidden="true" />
                {g.facts[2]}
              </li>
            </ul>
          </div>
        </div>

        {/* The living index: every template as a tile in its own colours and
            type, two rows gliding opposite ways. Each row is drawn twice so
            the loop is seamless; the copy is inert and hidden from readers. */}
        {/* The 25 on a 3D ring: drag to spin, click to jump to the band. */}
        <Cards3D
          layout="ring"
          lang={lang}
          className="gal-ring"
          label={lang === 'ar' ? 'حلقة القوالب ثلاثية الأبعاد' : '3D ring of templates'}
          hint={lang === 'ar' ? 'اسحب لتدوير الحلقة، واضغط على قالبٍ لتنتقل إليه' : 'Drag to spin the ring, click a template to jump to it'}
          onPick={(id) => {
            document.getElementById(`tpl-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            history.replaceState(null, '', `#tpl-${id}`)
          }}
        />
        <LivingIndex lang={lang} label={g.index} hrefBase="#tpl-" className="gal-in" style={{ ['--i' as string]: 4 }} />

        {TEMPLATES.map((tpl, i) => (
          <TemplateBand key={tpl.id} template={tpl} index={i} lang={lang} />
        ))}

        <section className="container-page py-16 md:py-24">
          <div className="sa-pop glass-strong mx-auto max-w-3xl rounded-[var(--nq-radius-xl)] p-8 text-center md:p-12">
            <h2 className="mb-3 text-[clamp(1.75rem,4vw,2.5rem)] font-extrabold">{g.closeTitle}</h2>
            <p className="text-[var(--nq-muted-foreground)] mx-auto mb-6 max-w-xl text-lg">
              {g.closeLede}
            </p>
            <Link
              href="/new"
              className="btn-glow inline-flex min-h-12 items-center gap-2 rounded-[var(--nq-radius-md)] px-6 text-lg font-bold"
              style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
              data-tilt
            >
              {g.closeCta}
              <ArrowRight size={19} className="btn-arrow icon-flip" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--nq-border)] py-8">
        <div className="container-page text-[var(--nq-muted-foreground)] flex flex-wrap items-center justify-between gap-3 text-sm">
          <Wordmark />
          <span>{g.footer}</span>
        </div>
      </footer>
    </>
  )
}
