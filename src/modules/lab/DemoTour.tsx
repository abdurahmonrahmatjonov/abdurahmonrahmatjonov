/** Three short "try this" steps shown above a demo. */
export function DemoTour({ title, steps }: { title: string; steps?: string[] }) {
  if (!steps?.length) return null
  return (
    <div className="demo-tour">
      <span className="label">{title}</span>
      <ol>
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </div>
  )
}
