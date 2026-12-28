import type { Metadata } from 'next'
import { Resume } from '@/views/Resume/Resume'

export const metadata: Metadata = {
  alternates: { canonical: '/resume' },
  openGraph: { images: ['/og/home.png'] },
  title: 'Resume',
  description: 'Resume of Abdurahmon Rahmatjonov, web and mobile developer (Next.js, React Native, SAP Business One).',
}

export default function Page() {
  return <Resume />
}
