'use client'

/**
 * `/admin` — the owner's switch for publishing before launch. Enter the
 * ADMIN_KEY once on a browser; the server sets an httpOnly cookie and the
 * «انشر» button appears on the review page for that browser only. Not linked
 * from anywhere, and kept out of search engines by the layout's robots meta.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { Glass, Wordmark } from '@/components/ui'

type Status = { admin: boolean; open: boolean; canPublish: boolean }

export default function AdminPage() {
  const [status, setStatus] = useState<Status | null>(null)
  const [key, setKey] = useState('')
  const [hint, setHint] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = () =>
    fetch('/api/admin', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setHint('تعذّر الاتصال بالخادم.'))

  useEffect(() => {
    void refresh()
  }, [])

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setHint(null)
    const r = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key }),
    }).catch(() => null)
    setBusy(false)
    if (!r || !r.ok) {
      setHint('المفتاح غير صحيح.')
      return
    }
    setKey('')
    void refresh()
  }

  const signOut = async () => {
    await fetch('/api/admin', { method: 'DELETE' }).catch(() => null)
    void refresh()
  }

  return (
    <main className="container-page flex min-h-dvh flex-col items-center justify-center py-16">
      <Link href="/" className="mb-8">
        <Wordmark />
      </Link>
      <Glass intensity="strong" className="w-full max-w-md p-8">
        <h1 className="mb-2 text-2xl font-extrabold">لوحة المشرف</h1>
        <p className="text-[var(--nq-muted-foreground)] mb-6 text-sm leading-relaxed">
          النشر مقتصرٌ على المشرف حتى الإطلاق الرسمي. أدخل المفتاح مرةً واحدة على هذا المتصفح ليظهر لك زرّ
          «انشر».
        </p>

        {status ? (
          <p className="mb-6 flex items-center gap-2 text-sm font-medium" role="status">
            <ShieldCheck size={18} aria-hidden="true" style={{ color: 'var(--nq-accent)' }} />
            {status.open
              ? 'النشر مفتوحٌ للجميع الآن.'
              : status.admin
                ? 'هذا المتصفح مسجَّل بوصفه مشرفًا، ويمكنه النشر.'
                : 'هذا المتصفح غير مسجَّل، والنشر مخفيٌّ فيه.'}
          </p>
        ) : null}

        {status?.admin ? (
          <div className="flex flex-wrap gap-3">
            <Link
              href="/new"
              className="inline-flex min-h-11 items-center rounded-[var(--nq-radius-md)] px-5 font-semibold"
              style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
            >
              أنشئ صفحة
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--nq-radius-md)] border border-[var(--nq-border-strong)] px-5 font-semibold"
            >
              <LogOut size={17} aria-hidden="true" />
              تسجيل الخروج
            </button>
          </div>
        ) : (
          <form onSubmit={signIn} className="space-y-3">
            <label htmlFor="admin-key" className="block text-sm font-semibold">
              مفتاح المشرف
            </label>
            <input
              id="admin-key"
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              dir="ltr"
              className="min-h-11 w-full rounded-[var(--nq-radius-md)] border border-[var(--nq-border-strong)] bg-[var(--glass-bg-subtle)] px-3"
            />
            <button
              type="submit"
              disabled={busy || !key}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--nq-radius-md)] px-5 font-semibold disabled:opacity-60"
              style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
            >
              <KeyRound size={17} aria-hidden="true" />
              {busy ? 'جارٍ التحقّق…' : 'دخول'}
            </button>
            {hint ? (
              <p className="text-[var(--nq-muted-foreground)] text-sm" role="status">
                {hint}
              </p>
            ) : null}
          </form>
        )}
      </Glass>
    </main>
  )
}
