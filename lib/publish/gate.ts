import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Who may publish, before the official launch (2026-10-01, owner's request:
 * «زر انشر فقط الي انا الادمن… لما اطلق المنصة بشكل رسمي بظهرو»).
 *
 *   - PUBLISH_OPEN=true  → everyone may publish (flip this on launch day).
 *   - otherwise          → only the admin, i.e. a browser holding the admin
 *                          cookie, which /admin issues for the right ADMIN_KEY.
 *
 * Fails CLOSED: with no ADMIN_KEY set, nobody is admin. The cookie never holds
 * the key itself, only an HMAC of a fixed label under it, so reading the
 * cookie does not reveal the key and rotating the key signs every browser out.
 */

export const ADMIN_COOKIE = 'nq_admin'

function adminKey(): string | null {
  const k = process.env.ADMIN_KEY?.trim()
  return k && k.length >= 16 ? k : null
}

export function publishOpen(): boolean {
  return process.env.PUBLISH_OPEN === 'true'
}

/** The value the admin cookie must carry. Null when no key is configured. */
export function adminCookieValue(): string | null {
  const k = adminKey()
  return k ? createHmac('sha256', k).update('nuqush-admin-v1').digest('base64url') : null
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function keyMatches(candidate: unknown): boolean {
  const k = adminKey()
  return typeof candidate === 'string' && k !== null && safeEqual(candidate.trim(), k)
}

export function isAdmin(cookieValue: string | undefined): boolean {
  const want = adminCookieValue()
  return !!want && !!cookieValue && safeEqual(cookieValue, want)
}

export function canPublish(cookieValue: string | undefined): boolean {
  return publishOpen() || isAdmin(cookieValue)
}
