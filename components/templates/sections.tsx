'use client'

/**
 * Section bodies, redesigned 2026-10-04 (owner: «زبط» Skills, Projects,
 * Contact, Education). The template keeps its own card SHAPE (ledger, petal,
 * vhs…); these are the contents, styled from the template's tokens, so every
 * template inherits them. CSS: «Section bodies» in app/templates.css.
 */

import { useState } from 'react'
import {
  AtSign,
  BookOpen,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  HeartHandshake,
  Instagram,
  Languages,
  Linkedin,
  Phone,
  Twitter,
  User,
  Users,
} from 'lucide-react'
import type { LinkKind, Profile } from '@/lib/schema'
import { formatGpa, formatNumber, resolveField, t, type Lang } from '@/lib/i18n'

type Project = Profile['sections']['projects'][number]
type Skill = Profile['sections']['skills'][number]
type Link = Profile['sections']['links'][number]
type Education = NonNullable<Profile['sections']['education']>

function Field({ value, lang, as: Tag = 'span', className }: { value: Parameters<typeof resolveField>[0]; lang: Lang; as?: 'span' | 'p' | 'h3' | 'h4'; className?: string }) {
  const f = resolveField(value, lang)
  if (!f) return null
  return (
    <Tag className={className} lang={f.lang} dir={f.lang === 'ar' ? 'rtl' : 'ltr'}>
      {f.text}
    </Tag>
  )
}

/* ── Projects ──────────────────────────────────────────────────────────── */

const KIND_ICON = { course: BookOpen, team: Users, personal: User } as const
export const kindKey = (k: Project['kind']) => (k === 'course' ? 'courseProject' : k === 'team' ? 'teamProject' : 'personalProject')

/** The inside of one project card; the template wraps it in its own shape. */
export function ProjectBody({ project, lang }: { project: Project; lang: Lang }) {
  const Icon = KIND_ICON[project.kind]
  return (
    <div className="pj">
      <div className="pj-top">
        <span data-badge className={`pj-kind pj-kind-${project.kind}`}>
          <Icon size={13} aria-hidden="true" />
          {t(kindKey(project.kind), lang)}
        </span>
        {project.year ? <span className="pj-year">{formatNumber(project.year, lang, { useGrouping: false })}</span> : null}
      </div>
      <Field value={project.title} lang={lang} as="h3" className="pj-title" />
      {project.courseName ? (
        <p className="pj-course">
          <BookOpen size={14} aria-hidden="true" />
          <Field value={project.courseName} lang={lang} />
        </p>
      ) : null}
      <Field value={project.description} lang={lang} as="p" className="pj-desc" />
      {project.tools.length ? (
        <ul className="pj-tools" dir="ltr">
          {project.tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      ) : null}
      {project.url ? (
        <a className="pj-link" href={project.url} target="_blank" rel="noopener noreferrer">
          {lang === 'ar' ? 'شاهد المشروع' : 'View project'}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  )
}

/** Filter tabs over the list; only kinds that exist are offered. */
export function ProjectsFilter({
  projects,
  lang,
  children,
}: {
  projects: Project[]
  lang: Lang
  children: (visible: Project[]) => React.ReactNode
}) {
  const [kind, setKind] = useState<Project['kind'] | 'all'>('all')
  const kinds = (['team', 'personal', 'course'] as const).filter((k) => projects.some((p) => p.kind === k))
  const visible = kind === 'all' ? projects : projects.filter((p) => p.kind === kind)
  return (
    <>
      {kinds.length > 1 ? (
        <div className="pj-tabs" role="group" aria-label={lang === 'ar' ? 'تصفية المشاريع' : 'Filter projects'}>
          <button type="button" className="pj-tab" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
            {lang === 'ar' ? 'الكل' : 'All'}
            <span className="pj-tab-n">{formatNumber(projects.length, lang)}</span>
          </button>
          {kinds.map((k) => {
            const Icon = KIND_ICON[k]
            return (
              <button key={k} type="button" className="pj-tab" aria-pressed={kind === k} onClick={() => setKind(k)}>
                <Icon size={14} aria-hidden="true" />
                {t(kindKey(k), lang)}
                <span className="pj-tab-n">{formatNumber(projects.filter((p) => p.kind === k).length, lang)}</span>
              </button>
            )
          })}
        </div>
      ) : null}
      {children(visible)}
    </>
  )
}

/* ── Skills ────────────────────────────────────────────────────────────── */

const GROUP_ICON = { technical: Code2, language: Languages, soft: HeartHandshake } as const

/** «العربية — اللغة الأم» → name «العربية», level «اللغة الأم». */
function splitLevel(text: string) {
  const m = text.split(/\s+[—–-]\s+/)
  return m.length > 1 ? { name: m[0], level: m.slice(1).join(' — ') } : { name: text, level: '' }
}

export function SkillsBody({ skills, lang }: { skills: Skill[]; lang: Lang }) {
  const groups = (['technical', 'language', 'soft'] as const)
    .map((g) => ({ g, items: skills.filter((s) => s.group === g) }))
    .filter((x) => x.items.length)
  return (
    <div className="sk">
      {groups.map(({ g, items }) => {
        const Icon = GROUP_ICON[g]
        return (
          <section key={g} className={`sk-group sk-${g}`}>
            <header className="sk-head">
              <span className="sk-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <h3 className="sk-title">{t(g, lang)}</h3>
              <span className="sk-count">{formatNumber(items.length, lang)}</span>
            </header>
            <ul className="sk-list">
              {items.map((s) => {
                const f = resolveField(s.name, lang)
                if (!f) return null
                const { name, level } = g === 'language' ? splitLevel(f.text) : { name: f.text, level: '' }
                return (
                  <li key={s.id} data-pill className="sk-chip" lang={f.lang} dir={f.lang === 'ar' ? 'rtl' : 'ltr'}>
                    <span>{name}</span>
                    {level ? <span className="sk-level">{level}</span> : null}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/* ── Education ─────────────────────────────────────────────────────────── */

export function EducationBody({ edu, lang }: { edu: Education; lang: Lang }) {
  const done = edu.expectedGraduation != null && edu.expectedGraduation < new Date().getFullYear()
  const pct = typeof edu.gpa === 'number' ? Math.max(0, Math.min(1, edu.gpa / edu.gpaScale)) : null
  return (
    <div className="ed">
      <span className="ed-badge" aria-hidden="true">
        <GraduationCap size={26} />
      </span>
      <div className="ed-main">
        <Field value={edu.university} lang={lang} as="h3" className="ed-uni" />
        <Field value={edu.major} lang={lang} as="p" className="ed-major" />
        <p className="ed-chips">
          {edu.expectedGraduation ? (
            <span className={done ? 'ed-chip ed-chip-done' : 'ed-chip'}>
              {done ? (lang === 'ar' ? 'تخرّج ' : 'Graduated ') : lang === 'ar' ? 'التخرّج المتوقّع ' : 'Expected '}
              {formatNumber(edu.expectedGraduation, lang, { useGrouping: false })}
            </span>
          ) : null}
          {edu.year ? (
            <span className="ed-chip">
              {lang === 'ar' ? 'السنة ' : 'Year '}
              {formatNumber(edu.year, lang)}
            </span>
          ) : null}
        </p>
      </div>
      {pct != null ? (
        <div className="ed-gpa" style={{ ['--p' as string]: pct }}>
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle className="ed-gpa-track" cx="32" cy="32" r="27" pathLength={1} />
            <circle className="ed-gpa-fill" cx="32" cy="32" r="27" pathLength={1} />
          </svg>
          <span className="ed-gpa-v">{formatGpa(edu.gpa!, lang)}</span>
          <span className="ed-gpa-l">
            {lang === 'ar' ? 'المعدّل من ' : 'GPA of '}
            {formatNumber(edu.gpaScale, lang)}
          </span>
        </div>
      ) : null}
    </div>
  )
}

/* ── Contact ───────────────────────────────────────────────────────────── */

const LINK_ICON: Record<LinkKind, typeof AtSign> = {
  email: AtSign,
  phone: Phone,
  linkedin: Linkedin,
  github: Github,
  behance: Globe,
  x: Twitter,
  instagram: Instagram,
  website: Globe,
  other: Globe,
}
const LINK_LABEL: Record<LinkKind, { ar: string; en: string }> = {
  email: { ar: 'البريد الإلكتروني', en: 'Email' },
  phone: { ar: 'الهاتف', en: 'Phone' },
  linkedin: { ar: 'لينكدإن', en: 'LinkedIn' },
  github: { ar: 'غيت هب', en: 'GitHub' },
  behance: { ar: 'بيهانس', en: 'Behance' },
  x: { ar: 'إكس', en: 'X' },
  instagram: { ar: 'إنستغرام', en: 'Instagram' },
  website: { ar: 'الموقع', en: 'Website' },
  other: { ar: 'رابط', en: 'Link' },
}

function hrefOf(l: Link) {
  if (l.kind === 'email') return `mailto:${l.value}`
  if (l.kind === 'phone') return `tel:${l.value.replace(/\s/g, '')}`
  return /^https?:\/\//.test(l.value) ? l.value : `https://${l.value}`
}

function shown(l: Link) {
  return l.value.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

export function ContactBody({ links, lang }: { links: Link[]; lang: Lang }) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (l: Link) => {
    try {
      await navigator.clipboard.writeText(l.value)
      setCopied(l.id)
      window.setTimeout(() => setCopied((c) => (c === l.id ? null : c)), 1600)
    } catch {
      /* clipboard refused: the link itself still works */
    }
  }
  // The email first: it is the one people act on.
  const ordered = [...links].sort((a, b) => (a.kind === 'email' ? -1 : 0) - (b.kind === 'email' ? -1 : 0))
  return (
    <ul className="ct">
      {ordered.map((l) => {
        const Icon = LINK_ICON[l.kind]
        const external = l.kind !== 'email' && l.kind !== 'phone'
        const canCopy = l.kind === 'email' || l.kind === 'phone'
        return (
          <li key={l.id} className={l.kind === 'email' ? 'ct-item is-primary' : 'ct-item'}>
            <a className="ct-link" title={l.value} href={hrefOf(l)} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
              <span className="ct-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className="ct-text">
                <span className="ct-label">{l.label ? resolveField(l.label, lang)?.text : LINK_LABEL[l.kind][lang]}</span>
                <span className="ct-value" dir="ltr">
                  {shown(l)}
                </span>
              </span>
              {external ? <ExternalLink size={15} className="ct-go" aria-hidden="true" /> : null}
            </a>
            {canCopy ? (
              <button
                type="button"
                className="ct-copy"
                onClick={() => void copy(l)}
                aria-label={(lang === 'ar' ? 'نسخ ' : 'Copy ') + LINK_LABEL[l.kind][lang]}
              >
                {copied === l.id ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                <span className="ct-copy-t" aria-live="polite">
                  {copied === l.id ? (lang === 'ar' ? 'نُسخ' : 'Copied') : ''}
                </span>
              </button>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
