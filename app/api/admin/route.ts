import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE, adminCookieValue, canPublish, isAdmin, keyMatches, publishOpen } from '@/lib/publish/gate'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET → { admin, open, canPublish } for the current browser. */
export async function GET() {
  const v = (await cookies()).get(ADMIN_COOKIE)?.value
  return NextResponse.json(
    { admin: isAdmin(v), open: publishOpen(), canPublish: canPublish(v) },
    { headers: { 'cache-control': 'no-store' } }
  )
}

/** POST { key } → sets the admin cookie when the key is right. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  // A small fixed delay blunts guessing without any state to keep.
  await new Promise((r) => setTimeout(r, 400))
  const value = adminCookieValue()
  if (!value || !keyMatches(body?.key)) {
    return NextResponse.json({ error: 'المفتاح غير صحيح.' }, { status: 401 })
  }
  const res = NextResponse.json({ admin: true })
  res.cookies.set(ADMIN_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return res
}

/** DELETE → signs this browser out of admin. */
export async function DELETE() {
  const res = NextResponse.json({ admin: false })
  res.cookies.set(ADMIN_COOKIE, '', { path: '/', maxAge: 0 })
  return res
}
