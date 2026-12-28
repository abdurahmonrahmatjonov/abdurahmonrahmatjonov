'use client'

import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from '@/hooks/useInView'

type Props = {
  as?: ElementType
  className?: string
  /** Stagger delay in ms. */
  delay?: number
  style?: CSSProperties
  children: ReactNode
}

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, style, children }: Props) {
  const [ref, inView] = useInView<HTMLElement>({ once: true, rootMargin: '0px 0px -40px 0px', threshold: 0.1 })
  return (
    <Tag
      ref={ref}
      className={`reveal${inView ? ' in' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? { ...style, transitionDelay: `${delay}ms` } : style}
    >
      {children}
    </Tag>
  )
}
