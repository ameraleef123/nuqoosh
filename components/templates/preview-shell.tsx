'use client'

/**
 * Preview chrome around a real template render — `/preview/{id}`.
 *
 * Redesigned 2026-10-04 (owner: the bar needed a real design and the Nuqoosh
 * mark, to get back to the home page). Two rows on one glass bar:
 *   1. the brand (→ home) and «all templates» at the start; the current
 *      template's name and number between previous/next arrows in the
 *      middle; the call to action at the end;
 *   2. every template in ONE scrolling row — each chip carries a dot of that
 *      template's own accent (data-template scopes the token) — with scroll
 *      buttons, fading edges, and the current one brought into view.
 * The template's own site bar (name, sections, language, theme) renders
 * below, inside the template.
 */

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import { TemplateRenderer } from './renderer'
import { useLang } from '@/components/providers'
import { Wordmark } from '@/components/ui'
import { formatNumber } from '@/lib/i18n'
import { getTemplate, templateName, TEMPLATES } from '@/lib/templates'
import type { Profile } from '@/lib/schema'
import { cn } from '@/lib/cn'

export function PreviewShell({ templateId, profile }: { templateId: string; profile: Profile }) {
  const { lang } = useLang()
  const template = getTemplate(templateId)
  const shown: Profile = { ...profile, templateId }
  const ar = lang === 'ar'

  const index = Math.max(0, TEMPLATES.findIndex((t) => t.id === template.id))
  const prev = TEMPLATES[(index - 1 + TEMPLATES.length) % TEMPLATES.length]
  const next = TEMPLATES[(index + 1) % TEMPLATES.length]

  const strip = useRef<HTMLDivElement>(null)

  // Bring the current template into view in the strip, without moving the page.
  useEffect(() => {
    const box = strip.current
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!box || !el) return
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    box.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: 'instant' as ScrollBehavior })
  }, [templateId])

  // Scroll buttons are physical: the left one always moves the strip left.
  const scrollStrip = (dir: -1 | 1) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.7, behavior: 'smooth' })

  const t = {
    home: ar ? 'نُقوش — الصفحة الرئيسية' : 'Nuqoosh — home',
    all: ar ? 'كل القوالب' : 'All templates',
    prev: ar ? 'القالب السابق' : 'Previous template',
    next: ar ? 'القالب التالي' : 'Next template',
    cta: ar ? 'أنشئ موقعك بهذا القالب' : 'Create your site with this template',
    ctaShort: ar ? 'ابدأ' : 'Start',
    switch: ar ? 'تبديل القالب' : 'Switch template',
    left: ar ? 'حرّك القائمة إلى اليسار' : 'Scroll the list left',
    right: ar ? 'حرّك القائمة إلى اليمين' : 'Scroll the list right',
    of: (n: string, total: string) => (ar ? `القالب ${n} من ${total}` : `Template ${n} of ${total}`),
  }

  return (
    <>
      <header className="pv-bar">
        <div className="pv-inner container-page">
          <div className="pv-row">
            <div className="pv-start">
              <Link href="/" aria-label={t.home} className="pv-brand">
                <Wordmark />
              </Link>
              <span className="pv-divider" aria-hidden="true" />
              <Link href="/gallery" className="pv-all">
                <LayoutGrid size={16} aria-hidden="true" />
                <span>{t.all}</span>
              </Link>
            </div>

            <div className="pv-current" data-template={template.id}>
              <Link href={`/preview/${prev.id}`} className="pv-step" aria-label={`${t.prev}: ${templateName(prev, lang)}`}>
                <ChevronRight size={18} className="icon-flip" aria-hidden="true" />
              </Link>
              <div className="pv-current-text">
                <span className="pv-current-n">{t.of(formatNumber(index + 1, lang), formatNumber(TEMPLATES.length, lang))}</span>
                <span className="pv-current-name" style={{ fontFamily: ar ? 'var(--font-display)' : undefined }}>
                  <span className="pv-dot" aria-hidden="true" />
                  {templateName(template, lang)}
                </span>
              </div>
              <Link href={`/preview/${next.id}`} className="pv-step" aria-label={`${t.next}: ${templateName(next, lang)}`}>
                <ChevronLeft size={18} className="icon-flip" aria-hidden="true" />
              </Link>
            </div>

            <div className="pv-end">
              <Link href={`/new?template=${template.id}`} className="pv-cta">
                <span className="pv-cta-long">{t.cta}</span>
                <span className="pv-cta-short">{t.ctaShort}</span>
                <ArrowRight size={16} className="icon-flip" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <nav aria-label={t.switch} className="pv-strip-wrap">
            <button type="button" className="pv-scroll pv-scroll-l" aria-label={t.left} onClick={() => scrollStrip(-1)}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <div ref={strip} className="pv-strip">
              {TEMPLATES.map((tpl, i) => {
                const on = tpl.id === template.id
                return (
                  <Link
                    key={tpl.id}
                    href={`/preview/${tpl.id}`}
                    aria-current={on ? 'page' : undefined}
                    className={cn('pv-chip', on && 'is-on')}
                    data-template={tpl.id}
                  >
                    <span className="pv-chip-dot" aria-hidden="true" />
                    <span className="pv-chip-n">{formatNumber(i + 1, lang)}</span>
                    {templateName(tpl, lang)}
                  </Link>
                )
              })}
            </div>
            <button type="button" className="pv-scroll pv-scroll-r" aria-label={t.right} onClick={() => scrollStrip(1)}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </nav>
        </div>
      </header>

      <TemplateRenderer profile={shown} template={template} lang={lang} nav="static" />
    </>
  )
}
