'use client'

import { useEffect, useRef, useState } from 'react'

type Options = { once?: boolean; rootMargin?: string; threshold?: number }

/** Tracks whether an element is on screen. With `once`, stays true after the first hit. */
export function useInView<T extends Element>({ once = false, rootMargin = '0px', threshold = 0 }: Options = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting && once) observer.disconnect()
      },
      { rootMargin, threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [once, rootMargin, threshold])

  return [ref, inView] as const
}
