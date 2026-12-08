'use client'

import { useState, type CSSProperties } from 'react'
import type { Lang } from '@/lib/i18n'

// Keep each facet mounted. The same triangles travel between both silhouettes.
const facets = [
  ['#ffbb72', '5% 53%, 49% 57%, 57% 77%', '11% 17%, 38% 31%, 16% 54%'],
  ['#ff7951', '19% 44%, 54% 49%, 49% 60%', '89% 17%, 84% 54%, 62% 31%'],
  ['#ee493b', '25% 9%, 59% 50%, 54% 66%', '16% 54%, 38% 31%, 50% 76%'],
  ['#ff9d58', '25% 9%, 48% 54%, 54% 66%', '38% 31%, 62% 31%, 50% 76%'],
  ['#ffd89a', '44% 52%, 65% 8%, 60% 59%', '62% 31%, 84% 54%, 50% 76%'],
  ['#ff653d', '65% 8%, 66% 51%, 53% 71%', '84% 54%, 72% 70%, 50% 87%'],
  ['#db4938', '43% 54%, 69% 46%, 57% 77%', '16% 54%, 50% 76%, 50% 87%'],
  ['#ffb05f', '57% 77%, 78% 29%, 83% 31%', '16% 54%, 28% 70%, 50% 87%'],
  ['#ffda9b', '78% 29%, 86% 28%, 96% 39%', '50% 76%, 84% 54%, 50% 87%'],
  ['#592e45', '86% 28%, 96% 39%, 89% 36%', '44% 80%, 56% 80%, 50% 87%'],
] as const

export function PaperSculpture({ fox = false }: { fox?: boolean }) {
  return (
    <span className="fold-model" data-fox={fox} aria-hidden="true">
      {facets.map(([color, bird, foxFace], index) => (
        <i key={index} style={{ backgroundColor: color, '--bird': `polygon(${bird})`, '--fox': `polygon(${foxFace})` } as CSSProperties} />
      ))}
    </span>
  )
}

export function FoldStage({ lang }: { lang: Lang }) {
  const [fox, setFox] = useState(false)
  const label = lang === 'ar'
    ? fox ? 'اطوِ الورقة لطائر' : 'اطوِ الورقة لثعلب'
    : fox ? 'Fold into a bird' : 'Fold into a fox'
  return (
    <button className="fold-stage" type="button" onClick={() => setFox(!fox)}>
      <PaperSculpture fox={fox} />
      <span className="fold-action">{label}</span>
    </button>
  )
}
