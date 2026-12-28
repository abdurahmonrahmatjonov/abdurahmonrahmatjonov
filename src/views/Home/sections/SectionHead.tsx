import type { ReactNode } from 'react'
import { Reveal } from '@/components/ui/Reveal'

// kicker states a real fact about the section (counts, dates), not a decorative number
type Props = { kicker: string; title: ReactNode; intro?: ReactNode }

export function SectionHead({ kicker, title, intro }: Props) {
  return (
    <Reveal className="sec-head">
      <p className="label">{kicker}</p>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </Reveal>
  )
}
