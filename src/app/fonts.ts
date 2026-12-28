import { Barlow, Geist, Geist_Mono, Inter } from 'next/font/google'

export const sans = Geist({ subsets: ['latin', 'cyrillic'], variable: '--font-sans', display: 'swap' })
export const mono = Geist_Mono({ subsets: ['latin', 'cyrillic'], variable: '--font-mono', display: 'swap' })

// The real products' own typefaces, used only inside the Lab demos, so they are not preloaded.
export const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', preload: false })
export const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '700', '900'], variable: '--font-barlow', display: 'swap', preload: false })

export const fontClasses = `${sans.variable} ${mono.variable} ${inter.variable} ${barlow.variable}`
