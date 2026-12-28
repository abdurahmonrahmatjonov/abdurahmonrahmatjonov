import { Footer } from '@/components/layout/Footer'
import { Nav } from '@/components/layout/Nav'
import { SceneBackground } from '@/components/three/SceneBackground'
import { getContent } from '@/content'
import { localePath, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { LabSection } from './sections/LabSection'
import { SelectedWork } from './sections/SelectedWork'
import { Skills } from './sections/Skills'

export function Home({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const c = getContent(locale)
  const props = { t, c, locale }
  const worldText = {
    projects: c.projects.map(({ id, name, tag, company, kinds, year, role }) => ({ id, name, tag, company, kinds, year, role })),
    companies: c.companies,
    jobs: c.experience.map(({ company, role, place, period }) => ({ company, role, place, period })),
    current: t.experience.current,
    roles: t.work.roles,
  }

  return (
    <>
      <SceneBackground text={worldText} />
      <Nav t={t.nav} locale={locale} path="/" />
      <main id="top">
        <Hero {...props} />
        <About {...props} />
        <Experience {...props} />
        <SelectedWork {...props} />
        <LabSection {...props} />
        <Skills {...props} />
        <Contact {...props} />
      </main>
      <Footer t={t} home={localePath(locale, '/')} scene />
    </>
  )
}
