// Shared UI primitives

import { useId, isValidElement, cloneElement } from 'react'

export function Field({ label, hint, error, children, required, className = '' }) {
  const id = useId()
  const errorId = `${id}-err`
  const labelId = `${id}-label`

  // Associate the label + error with the control when the child is one of our
  // form primitives; otherwise expose the label to grouped controls via role=group.
  const isFormControl = isValidElement(children) && (children.type === Input || children.type === Textarea)
  const controlId = isFormControl ? (children.props.id ?? id) : undefined
  const control = isFormControl
    ? cloneElement(children, {
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
        'aria-required': required || undefined,
      })
    : (
      <div role="group" aria-labelledby={labelId}>
        {children}
      </div>
    )

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label id={labelId} htmlFor={controlId} className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        {hint && <span className="text-xs font-normal text-gray-500 ml-2">{hint}</span>}
      </label>
      {control}
      {error && <p id={errorId} className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Input({ className = '', type, inputMode, ...props }) {
  // Number fields get a numeric keypad on mobile keyboards by default.
  const mode = inputMode ?? (type === 'number' ? 'decimal' : undefined)
  return (
    <input
      type={type}
      inputMode={mode}
      className={`w-full rounded-lg border border-gray-300 px-3 py-3 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 ${className}`}
      {...props}
    />
  )
}

export function Textarea({ className = '', rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded-lg border border-gray-300 px-3 py-3 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none ${className}`}
      {...props}
    />
  )
}

export function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="flex w-full rounded-lg border border-gray-300 overflow-hidden">
      {options.map((opt, i) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          aria-pressed={value === opt}
          className={`flex-1 py-3 text-sm font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${
            i > 0 ? 'border-l border-gray-300' : ''
          } ${
            value === opt
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
          value ? 'bg-blue-600' : 'bg-gray-300'
        }`}
        role="switch"
        aria-checked={value}
        aria-label={label}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            value ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )
}

export function PrimaryButton({ children, onClick, disabled, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-xl bg-blue-600 px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${className}`}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border border-gray-300 bg-white px-6 py-4 text-base font-semibold text-gray-700 transition-colors hover:bg-gray-50 active:bg-gray-100 min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${className}`}
    >
      {children}
    </button>
  )
}

export function StepProgress({ current, total, labels }) {
  return (
    <div className="px-4 pt-4 pb-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-blue-600" aria-live="polite">
          Step {current} of {total}
        </span>
        <span className="text-xs text-gray-500">{labels?.[current - 1] || ''}</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < current ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export function SectionTitle({ children }) {
  return (
    <h2 className="text-lg font-bold text-gray-800 mb-4">{children}</h2>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-4 ${className}`}>
      {children}
    </div>
  )
}
