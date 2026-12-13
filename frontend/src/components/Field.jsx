import { useId } from 'react'

/** A labelled input, or a select when `children` (options) are given. */
export default function Field({ label, children, className = '', ...props }) {
  const id = useId()
  const Control = children ? 'select' : 'input'
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <Control id={id} className="input" {...props}>{children}</Control>
    </div>
  )
}
