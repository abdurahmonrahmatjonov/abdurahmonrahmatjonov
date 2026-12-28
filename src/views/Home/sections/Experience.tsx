import { Reveal } from '@/components/ui/Reveal'
import type { SectionProps } from '../types'
import { SectionHead } from './SectionHead'

export function Experience({ t: { experience: t }, c }: SectionProps) {
  return (
    <section className="section" id="experience">
      <div className="wrap">
        <div className="col">
          <SectionHead kicker={t.kicker} title={<>{t.titleA}<span className="grad">{t.titleGrad}</span>{t.titleB}</>} />
          <div className="timeline">
            {c.experience.map((job, i) => (
              <Reveal key={job.id} className="job glass">
                <div className="job-head">
                  <div className="job-when">
                    <span className="label">{job.period}</span>
                    {i === 0 && <span className="badge">{t.current}</span>}
                  </div>
                  <h3>{job.company}</h3>
                  <span className="role">
                    {job.role} · {job.place}
                  </span>
                  <p className="summary">{job.summary}</p>
                </div>
                {job.points.length > 0 && (
                  <ul>
                    {job.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
