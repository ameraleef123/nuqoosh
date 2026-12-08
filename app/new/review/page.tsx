'use client'

/**
 * `/new/review` — "this is what we understood". The draft rendered in a real
 * template, with an honest line about what was and was not recognised, and a
 * strip to try the four templates on the student's own data.
 *
 * The wizard (Phase 3) replaces the "edit" button here with the six steps.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Rocket } from 'lucide-react'
import { TemplateRenderer } from '@/components/templates/renderer'
import { useLang } from '@/components/providers'
import { getTemplate, templateName, TEMPLATES } from '@/lib/templates'
import { loadDraft, saveDraft, type Draft } from '@/lib/draft'
import { ChevronDown } from 'lucide-react'

const LABEL: Record<string, string> = {
  about: 'نبذة',
  education: 'الدراسة',
  projects: 'المشاريع',
  volunteering: 'التطوّع',
  activities: 'النشاطات',
  experience: 'الخبرة',
  skills: 'المهارات',
  links: 'التواصل',
}

const EN_LABEL: Record<string, string> = {
  about: 'About', education: 'Education', projects: 'Projects', volunteering: 'Volunteering',
  activities: 'Activities', experience: 'Experience', skills: 'Skills', links: 'Contact',
}

export default function ReviewPage() {
  const { lang } = useLang()
  const ar = lang === 'ar'
  const router = useRouter()
  const [draft, setDraft] = useState<Draft | null | undefined>(undefined)
  const [publishing, setPublishing] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  // Publishing is admin-only until launch; hidden until the server says yes.
  const [canPublish, setCanPublish] = useState(false)

  useEffect(() => {
    setDraft(loadDraft())
    fetch('/api/admin', { cache: 'no-store' })
      .then((r) => r.json())
      .then((s: { canPublish?: boolean }) => setCanPublish(!!s.canPublish))
      .catch(() => setCanPublish(false))
  }, [])

  if (draft === undefined) return null
  if (draft === null) {
    return (
      <main className="container-page py-20 text-center">
        <p className="mb-4 text-lg">{ar ? 'لا توجد مسوّدة محفوظة على هذا الجهاز.' : 'There is no saved draft on this device.'}</p>
        <Link href="/new" className="underline underline-offset-4">
          {ar ? 'ارفع سيرتك الذاتية' : 'Upload your CV'}
        </Link>
      </main>
    )
  }

  const template = getTemplate(draft.profile.templateId)
  const names = ar ? LABEL : EN_LABEL
  const missing = Object.keys(LABEL).filter((k) => !draft.found.includes(k))

  const pick = (id: string) => {
    const next = { ...draft, profile: { ...draft.profile, templateId: id } }
    setDraft(next)
    saveDraft(next)
  }

  /**
   * One press. A first publish claims the handles and returns the edit token;
   * a later press on the same device updates the live page with that token.
   */
  const publish = async () => {
    setPublishing(true)
    setHint(null)
    try {
      const pub = draft.published
      const res = pub
        ? await fetch(`/api/profiles/${pub.id}`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json', 'x-edit-token': pub.editToken },
            body: JSON.stringify({ profile: draft.profile }),
          })
        : await fetch('/api/publish', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ profile: draft.profile }),
          })
      const json = await res.json()
      if (!res.ok) {
        setHint(json.error ?? 'ما زبطت. جرّب مرّة ثانية.')
        return
      }
      const published = pub
        ? { ...pub, publishedAt: new Date().toISOString() }
        : {
            id: json.id as string,
            handle: json.handle as string,
            latinHandle: json.latinHandle as string,
            editToken: json.editToken as string,
            publishedAt: new Date().toISOString(),
          }
      const next: Draft = {
        ...draft,
        profile: { ...draft.profile, handle: published.handle, latinHandle: published.latinHandle },
        published,
      }
      saveDraft(next)
      setDraft(next)
      router.push('/new/done')
    } catch {
      setHint('انقطع الاتصال. جرّب مرّة ثانية.')
    } finally {
      setPublishing(false)
    }
  }

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-[var(--nq-border)] bg-[var(--glass-bg-strong)] backdrop-blur-md">
        <div className="container-page flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
          <Link href="/new" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium">
            <ArrowRight size={17} className="icon-flip" aria-hidden="true" />
            {ar ? 'ملف آخر' : 'Another CV'}
          </Link>

          <label className="review-picker">
            <span className="sr-only">{ar ? 'اختيار القالب' : 'Choose template'}</span>
            <select value={template.id} onChange={event => pick(event.target.value)} disabled={publishing}>
              {TEMPLATES.map(tpl => <option key={tpl.id} value={tpl.id}>{templateName(tpl, lang)}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>

          <div className="flex items-center gap-2 empty:hidden">
            {canPublish ? (
              <button
                type="button"
                onClick={() => void publish()}
                disabled={publishing}
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--nq-radius-md)] px-5 font-semibold transition-opacity duration-200 disabled:opacity-60"
                style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
              >
                <Rocket size={17} aria-hidden="true" />
                {publishing ? (ar ? 'جارٍ النشر…' : 'Publishing…') : draft.published ? (ar ? 'حدّث الصفحة' : 'Update page') : (ar ? 'انشر' : 'Publish')}
              </button>
            ) : null}
          </div>
        </div>

        {hint && <p role="status" className="container-page pb-2 text-sm">{hint}</p>}
      </div>

      <details className="container-page py-2 text-sm">
        <summary className="cursor-pointer">{ar ? 'تفاصيل استيراد السيرة' : 'CV import details'}</summary>
        <p className="mt-2">{ar ? 'تعرّفنا على ' : 'Recognised: '}{draft.found.filter(k => names[k]).map(k => names[k]).join(ar ? '، ' : ', ') || (ar ? 'الاسم فقط' : 'name only')}.</p>
        {missing.length > 0 && <p>{ar ? 'لم نتعرّف على ' : 'Not recognised: '}{missing.map(k => names[k]).join(ar ? '، ' : ', ')}.</p>}
      </details>
      <TemplateRenderer key={template.id} profile={draft.profile} template={template} lang={lang} nav="static" />
    </>
  )
}
