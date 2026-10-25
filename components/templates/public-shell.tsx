'use client'

import { TemplateRenderer } from './renderer'
import { useLang } from '@/components/providers'
import type { Profile } from '@/lib/schema'
import { getTemplate } from '@/lib/templates'

/**
 * The public page shell: the template with its own site bar (name, section
 * links, language and theme), drawn inside the template so it matches it.
 *
 * Language is client state because the same URL serves both languages — there
 * are no /ar and /en routes. The page is still prerendered to static HTML in
 * Arabic, so the first paint needs no JavaScript.
 */
export function PublicShell({ profile }: { profile: Profile }) {
  const { lang } = useLang()
  const template = getTemplate(profile.templateId)

  return (
    <TemplateRenderer profile={profile} template={template} lang={lang} nav="sticky" />
  )
}
