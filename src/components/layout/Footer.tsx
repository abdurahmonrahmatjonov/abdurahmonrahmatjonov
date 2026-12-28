import Link from 'next/link'
import { profile } from '@/content/portfolio'
import type { Dict } from '@/i18n/dict/en'
import { SceneSwitch } from './SceneSwitch'

/** scene: show the 3D on/off switch (only pages with the 3D world) */
export function Footer({ t, home, scene = false }: { t: Dict; home: string; scene?: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap footer-in mono">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span className="footer-mid">
          Next.js · React Three Fiber · TypeScript
          {scene && <SceneSwitch label={t.footer.scene} on={t.footer.on} off={t.footer.off} />}
        </span>
        <span>
          <Link href="/resume">{t.nav.resume}</Link> · <Link href={`${home === '/' ? '' : home}/#top`}>{t.footer.top}</Link>
        </span>
      </div>
    </footer>
  )
}
