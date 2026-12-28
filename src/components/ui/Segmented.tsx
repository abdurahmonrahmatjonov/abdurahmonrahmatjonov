'use client'

type Option<T extends string | number> = { value: T; label: string }

type Props<T extends string | number> = {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}

export function Segmented<T extends string | number>({ options, value, onChange, label }: Props<T>) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={option.value === value ? 'active' : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
