'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { Lang } from '@/lib/i18n'
import { GalaxyFlight } from './galaxy-flight'

export function Spiral() {
  return <span className="space-spiral" aria-hidden="true"><i /></span>
}

export function Planet({ kind }: { kind: string }) {
  return (
    <span className="space-planet" data-world={kind} aria-hidden="true">
      <i className="space-ring" /><i className="space-globe" /><i className="space-ring space-ring-front" />
    </span>
  )
}

export function SpaceSky({ lang }: { lang: Lang }) {
  const [paused, setPaused] = useState(false)
  return (
    <>
      <div className="tpl-bg space-sky" data-bg="galaxy" aria-hidden="true">
        <Spiral /><Spiral /><Spiral />
        <div className="space-flight-layer"><GalaxyFlight paused={paused} /></div>
      </div>
      <button type="button" className="space-motion" aria-pressed={paused} onClick={() => setPaused(!paused)}
        aria-label={lang === 'ar' ? 'إيقاف حركة الفضاء مؤقتًا' : 'Pause space animation'}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </>
  )
}
