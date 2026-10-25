import { notFound } from 'next/navigation'
import { PreviewShell } from '@/components/templates/preview-shell'
import { TEMPLATES } from '@/lib/templates'
import { fixtures } from '@/lib/fixtures'

/**
 * Full-size template preview — `/preview/{templateId}`.
 *
 * Always shown with the owner's own CV (fixtures/full.json), so no invented
 * person appears on a public page. The with/without-experience switch is gone
 * at the owner's request; the no-experience case lives on in verify only.
 *
 * A builder route: the student sees a candidate template at their real viewport
 * with their own data before choosing it. Locked templates stay previewable;
 * the lock only appears at publish (Phase 4).
 */

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ template: t.id }))
}

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ template: string }>
}) {
  const { template } = await params

  if (!TEMPLATES.some((t) => t.id === template)) notFound()

  return <PreviewShell templateId={template} profile={fixtures.full} />
}
