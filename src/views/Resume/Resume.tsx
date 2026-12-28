import Image from 'next/image'
import Link from 'next/link'
import { experience, profile, projects } from '@/content/portfolio'
import { PrintButton } from './PrintButton'
import styles from './Resume.module.css'

const HIGHLIGHT_IDS = ['d-diller-web', 'd-diller-app', 'd-pos', 'novza-crm', 'silver-glass', 'credo']
/** Bullets per job on the one-page resume (the site shows them all). */
const MAX_POINTS = 4

const RESUME_SKILLS: [string, string][] = [
  ['Core', 'TypeScript, JavaScript, React 19, Next.js (App Router), React Native, HTML/CSS'],
  ['State & data', 'TanStack Query, Zustand, Redux Toolkit, React Hook Form, Zod, Axios, Socket.IO'],
  ['UI', 'Tailwind CSS, Ant Design, shadcn/Radix, Reanimated, Framer Motion, Three.js / R3F'],
  ['Mobile', 'React Native CLI & Expo, React Navigation, OneSignal, MMKV, Android & iOS releases'],
  ['Business', 'SAP Business One, Service Layer, ApexCharts, Recharts, ExcelJS, jsPDF, i18n (uz/ru)'],
  ['Backend', 'Node.js, Express, SQLite, Supabase, REST APIs'],
]

export function Resume() {
  const highlights = HIGHLIGHT_IDS.map((id) => projects.find((p) => p.id === id)).filter((p) => p !== undefined)
  const jobs = experience.filter((e) => e.id !== 'pdp')
  const school = experience.find((e) => e.id === 'pdp')

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/">← Back to portfolio</Link>
        <div>
          <a href={profile.resume} download>
            Download PDF
          </a>
          <PrintButton className={styles.print} />
        </div>
      </div>

      <article className={styles.sheet}>
        <header className={styles.header}>
          <div>
            <h1>{profile.name}</h1>
            <p className={styles.title}>Web &amp; Mobile Developer · Next.js · React Native · SAP Business One</p>
            <ul className={styles.contacts}>
              <li>{profile.location}</li>
              <li>
                <a href={profile.phoneHref}>{profile.phone}</a>
              </li>
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
              <li>
                <a href={profile.github}>{profile.githubLabel}</a>
              </li>
            </ul>
          </div>
          <Image className={styles.photo} src="/photo.jpg" alt="" width={96} height={96} priority />
        </header>

        <div className={styles.cols}>
          <main>
            <section>
              <h2>Profile</h2>
              <p>
                Web and mobile developer with 2.5 years of production experience building business software on SAP
                Business One. I ship Next.js admin platforms and React Native apps for dealer networks, retail, warehouses
                and finance teams, often owning a product end to end. 40+ business apps shipped. I work AI-first
                with Claude Code and ChatGPT.
              </p>
            </section>

            <section>
              <h2>Experience</h2>
              {jobs.map((job) => (
                <div key={job.id} className={styles.job}>
                  <div className={styles.jobHead}>
                    <h3>
                      {job.role} <span>· {job.company}</span>
                    </h3>
                    <span className={styles.when}>{job.period}</span>
                  </div>
                  <ul>
                    {job.points.slice(0, MAX_POINTS).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section>
              <h2>Selected projects</h2>
              <div className={styles.projects}>
                {highlights.map((p) => (
                  <div key={p.id} className={styles.project}>
                    <h3>
                      {p.name} <span>· {p.tag}</span>
                    </h3>
                    <p>{p.blurb}</p>
                    <p className={styles.stack}>
                      {p.stack.slice(0, 4).join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </main>

          <aside>
            <section>
              <h2>In numbers</h2>
              <dl className={styles.numbers}>
                <div>
                  <dt>40+</dt>
                  <dd>business apps shipped</dd>
                </div>
                <div>
                  <dt>10</dt>
                  <dd>React Native apps</dd>
                </div>
              </dl>
            </section>

            <section>
              <h2>Skills</h2>
              {RESUME_SKILLS.map(([k, v]) => (
                <p key={k} className={styles.skill}>
                  <b>{k}</b>
                  {v}
                </p>
              ))}
            </section>

            <section>
              <h2>AI in my workflow</h2>
              <p className={styles.skill}>
                Claude Code and ChatGPT daily: project memory (CLAUDE.md) in every repo, AI-assisted features, reviews,
                refactors and documentation.
              </p>
            </section>

            {school && (
              <section>
                <h2>Education</h2>
                <p className={styles.skill}>
                  <b>{school.company}</b>
                  {school.role}, {school.period}
                </p>
              </section>
            )}

            <section>
              <h2>Languages</h2>
              <p className={styles.skill}>Uzbek (native) · English (A2) · Russian (A2)</p>
            </section>
          </aside>
        </div>
      </article>
    </div>
  )
}
