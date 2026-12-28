import { ImageResponse } from 'next/og'
import { CASES, getCase, getContent } from '@/content'

// Link-preview images (1200×630), drawn at build time: /og/home.png and /og/<case>.png.
export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => [{ name: 'home.png' }, { name: 'apple-icon.png' }, ...CASES.map((c) => ({ name: `${c.slug}.png` }))]

const SIZE = { width: 1200, height: 630 }

function Card({ kicker, title, text, foot }: { kicker: string; title: string; text: string; foot: string }) {
  return (
    <div
      style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '64px 72px', background: '#07080d', color: '#f1f3f8', position: 'relative',
        backgroundImage: 'radial-gradient(circle at 12% 0%, rgba(139,92,246,0.45), transparent 55%), radial-gradient(circle at 92% 20%, rgba(34,211,238,0.28), transparent 50%)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#07080d', backgroundImage: 'linear-gradient(135deg, #a78bfa, #22d3ee 60%, #f0abfc)' }}>
          AR
        </div>
        <div style={{ fontSize: 26, color: '#c3c8d4', letterSpacing: 1 }}>{kicker}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ fontSize: title.length > 18 ? 84 : 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{title}</div>
        <div style={{ fontSize: 34, color: '#c3c8d4', lineHeight: 1.35, maxWidth: 1000 }}>{text}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#8a90a2' }}>
        <span>{foot}</span>
        <span style={{ backgroundImage: 'linear-gradient(90deg, #a78bfa, #22d3ee, #f0abfc)', backgroundClip: 'text', color: 'transparent' }}>Abdurahmon Rahmatjonov</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 8, backgroundImage: 'linear-gradient(90deg, #a78bfa, #22d3ee, #f0abfc)' }} />
    </div>
  )
}

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const slug = (await params).name.replace(/\.png$/, '')
  if (slug === 'apple-icon') {
    // home-screen icon for iPhones
    return new ImageResponse(
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 700, color: '#07080d', backgroundImage: 'linear-gradient(135deg, #a78bfa, #22d3ee 60%, #f0abfc)' }}>AR</div>,
      { width: 180, height: 180 },
    )
  }
  const cs = slug === 'home' ? null : getCase('en', slug)
  if (cs) {
    return new ImageResponse(
      <Card kicker={`Case study · ${cs.text.client}`} title={cs.project.name} text={cs.text.lede} foot={`${cs.project.year} · ${cs.project.stack.slice(0, 4).join(' · ')}`} />,
      SIZE,
    )
  }
  const { profile } = getContent('en')
  return new ImageResponse(
    <Card
      kicker={`${profile.role} · Tashkent`}
      title="I build web & mobile apps that businesses run on."
      text="Next.js and React Native. ERP, CRM, POS and dealer apps on SAP Business One. Eight live demos inside."
      foot="40+ business apps · 10 React Native apps"
    />,
    SIZE,
  )
}
