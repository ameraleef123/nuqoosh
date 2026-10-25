'use client'

/**
 * Experience — third design, 2026-10-04 (owner: «مش حلو، بدي اشي أقوى،
 * وشيل counts»). No summary counts. Two parts:
 *
 *   1. A TIME RULER: a year axis with one bar per job, so start, end,
 *      length, overlaps and gaps read at a glance. The current job runs to
 *      the present edge with a pulse. Time flows in the reading direction.
 *   2. TABS + PANEL: the roles as a list of tabs, the selected one opened in
 *      a large panel that fades in when the selection changes (flat: the
 *      owner asked for no 3D inside the card). A bar on the ruler selects its job too.
 *
 * Keyboard: the tabs are a proper tablist (arrow keys move, Home/End jump).
 */

import { useId, useMemo, useRef, useState } from 'react'
import { Building2, CalendarDays, Clock } from 'lucide-react'
import type { Profile } from '@/lib/schema'
import { formatDuration, formatNumber, formatRange, isPresent, jobMonths, resolveField, type Lang } from '@/lib/i18n'

type Job = Profile['sections']['experience'][number]

function Field({ value, lang, as: Tag = 'span', className }: { value: Job['role'] | undefined; lang: Lang; as?: 'span' | 'p' | 'h3'; className?: string }) {
  const f = resolveField(value, lang)
  if (!f) return null
  return (
    <Tag className={className} lang={f.lang} dir={f.lang === 'ar' ? 'rtl' : 'ltr'}>
      {f.text}
    </Tag>
  )
}

/** «شركة Seagull — عمّان» → «Seagull». */
function employerKey(text: string) {
  return text
    .split(/[—–\-(]/)[0]
    .replace(/^(شركة|مؤسسة|Company|The)\s+/i, '')
    .trim()
}

export function ExperienceTimeline({ jobs, lang }: { jobs: Job[]; lang: Lang }) {
  const ar = lang === 'ar'
  const [active, setActive] = useState(() => Math.max(0, jobs.findIndex((j) => isPresent(j.to))))
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const idBase = `xp${useId().replace(/:/g, '')}`

  // The ruler: month spans, the overall window, year ticks.
  const ruler = useMemo(() => {
    const spans = jobs.map((j) => jobMonths(j.from, j.to))
    const known = spans.filter((s): s is { start: number; end: number } => !!s)
    if (!known.length) return null
    const startYear = Math.floor(Math.min(...known.map((s) => s.start)) / 12)
    const endYear = Math.ceil(Math.max(...known.map((s) => s.end)) / 12)
    const min = startYear * 12
    const max = Math.max(endYear * 12, min + 12)
    const step = max - min > 12 * 12 ? 2 : 1
    const ticks: number[] = []
    for (let y = startYear; y * 12 <= max; y += step) ticks.push(y)
    // Chronological rows, oldest first.
    const rows = jobs
      .map((j, i) => ({ i, span: spans[i] }))
      .filter((r) => r.span)
      .sort((a, b) => a.span!.start - b.span!.start)
    return { min, max, ticks, rows }
  }, [jobs])

  const pos = (m: number) => (ruler ? ((m - ruler.min) / (ruler.max - ruler.min)) * 100 : 0)

  const select = (i: number, focus = false) => {
    setActive(i)
    if (focus) tabs.current[i]?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    const last = jobs.length - 1
    const map: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      ArrowRight: ar ? Math.max(0, active - 1) : Math.min(last, active + 1),
      ArrowLeft: ar ? Math.min(last, active + 1) : Math.max(0, active - 1),
      Home: 0,
      End: last,
    }
    if (e.key in map) {
      e.preventDefault()
      select(map[e.key], true)
    }
  }

  const job = jobs[active]
  const now = isPresent(job?.to)
  const range = job ? formatRange(job.from, job.to, lang) : ''
  const dur = job ? formatDuration(job.from, job.to, lang) : ''

  return (
    <div className="xp">
      {ruler ? (
        <figure className="xp-ruler" aria-label={ar ? 'المسار الزمني للخبرات' : 'Career timeline'}>
          <div className="xp-ruler-grid" aria-hidden="true">
            {ruler.ticks.map((y, t) => (
              <span key={y} className="xp-tick" data-odd={t % 2 ? '' : undefined} style={{ insetInlineStart: `${pos(y * 12)}%` }}>
                <span className="xp-tick-l">{formatNumber(y, lang, { useGrouping: false })}</span>
              </span>
            ))}
          </div>
          <ol className="xp-rows">
            {ruler.rows.map(({ i, span }, k) => {
              const j = jobs[i]
              const live = isPresent(j.to)
              const a = pos(span!.start)
              const z = pos(span!.end)
              // The name sits beside the bar, on whichever side has room.
              const after = z < 72
              return (
                <li key={j.id} className="xp-row">
                  <span
                    className={i === active ? 'xp-span-name is-active' : 'xp-span-name'}
                    aria-hidden="true"
                    style={after ? { insetInlineStart: `calc(${z}% + 0.45rem)` } : { insetInlineEnd: `calc(${100 - a}% + 0.45rem)` }}
                  >
                    {employerKey(resolveField(j.employer, lang)?.text ?? '')}
                  </span>
                  <button
                    type="button"
                    className={i === active ? 'xp-span is-active' : 'xp-span'}
                    data-live={live ? '' : undefined}
                    style={{
                      insetInlineStart: `${a}%`,
                      inlineSize: `max(0.9rem, ${z - a}%)`,
                      ['--d' as string]: `${k * 90}ms`,
                    }}
                    onClick={() => select(i)}
                    aria-label={`${resolveField(j.role, lang)?.text ?? ''} — ${employerKey(resolveField(j.employer, lang)?.text ?? '')}`}
                    aria-controls={`${idBase}-panel`}
                  />
                </li>
              )
            })}
          </ol>
        </figure>
      ) : null}

      <div className="xp-body">
        <div className="xp-tabs" role="tablist" aria-orientation="vertical" aria-label={ar ? 'المناصب' : 'Positions'} onKeyDown={onKey}>
          {jobs.map((j, i) => {
            const key = employerKey(resolveField(j.employer, lang)?.text ?? '')
            const y = jobMonths(j.from, j.to)
            const years = y
              ? `${formatNumber(Math.floor(y.start / 12), lang, { useGrouping: false })}${
                  isPresent(j.to) ? (ar ? ' – الآن' : ' – now') : ` – ${formatNumber(Math.floor((y.end - 1) / 12), lang, { useGrouping: false })}`
                }`
              : ''
            return (
              <button
                key={j.id}
                ref={(n) => {
                  tabs.current[i] = n
                }}
                type="button"
                role="tab"
                id={`${idBase}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${idBase}-panel`}
                tabIndex={i === active ? 0 : -1}
                className="xp-tab"
                onClick={() => select(i)}
              >
                <span className="xp-tab-mono" aria-hidden="true">
                  {key.slice(0, 1).toUpperCase()}
                </span>
                <span className="xp-tab-text">
                  <Field value={j.role} lang={lang} className="xp-tab-role" />
                  <span className="xp-tab-sub">
                    {key}
                    {years ? <span className="xp-tab-years"> · {years}</span> : null}
                  </span>
                </span>
                {isPresent(j.to) ? <span className="xp-tab-live" aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>

        {job ? (
          <div className="xp-stage">
            <article
              key={job.id}
              id={`${idBase}-panel`}
              role="tabpanel"
              aria-labelledby={`${idBase}-tab-${active}`}
              className="xp-panel"
            >
              <span className="xp-panel-glow" aria-hidden="true" />
              <header className="xp-panel-head">
                <span className="xp-panel-mono" aria-hidden="true">
                  {employerKey(resolveField(job.employer, lang)?.text ?? '').slice(0, 1).toUpperCase()}
                </span>
                <div className="xp-panel-titles">
                  {now ? <span className="xp-now">{ar ? 'المنصب الحالي' : 'Current role'}</span> : null}
                  <Field value={job.role} lang={lang} as="h3" className="xp-panel-role" />
                  <p className="xp-panel-org">
                    <Building2 size={16} aria-hidden="true" />
                    <Field value={job.employer} lang={lang} />
                  </p>
                </div>
              </header>
              {range || dur ? (
                <p className="xp-panel-meta">
                  {range ? (
                    <span className="xp-meta-chip">
                      <CalendarDays size={14} aria-hidden="true" />
                      <time>{range}</time>
                    </span>
                  ) : null}
                  {dur ? (
                    <span className="xp-meta-chip xp-meta-dur">
                      <Clock size={14} aria-hidden="true" />
                      {dur}
                    </span>
                  ) : null}
                </p>
              ) : null}
              <Field value={job.summary} lang={lang} as="p" className="xp-panel-summary" />
            </article>
          </div>
        ) : null}
      </div>
    </div>
  )
}
