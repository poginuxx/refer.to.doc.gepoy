import { Field, Input, SectionTitle } from './ui'

export default function VitalSignsStep({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)

  // Auto-sum GCS
  const handleGCSComponent = (key, val) => {
    const newData = { ...data, [key]: val }
    const e = parseInt(newData.gcsE) || 0
    const v = parseInt(newData.gcsV) || 0
    const m = parseInt(newData.gcsM) || 0
    if (e || v || m) {
      onChange('gcs', String(e + v + m))
    }
    onChange(key, val)
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle>Vital Signs</SectionTitle>

      <div className="flex gap-3 items-end">
        <Field label="BP Systolic" required error={errors?.bpSys} className="flex-1">
          <Input
            type="number"
            placeholder="e.g. 130"
            value={data.bpSys}
            onChange={set('bpSys')}
          />
        </Field>
        <div className="pb-3 text-xl font-light text-gray-500">/</div>
        <Field label="BP Diastolic" required error={errors?.bpDia} className="flex-1">
          <Input
            type="number"
            placeholder="e.g. 80"
            value={data.bpDia}
            onChange={set('bpDia')}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="HR (bpm)" required error={errors?.hr}>
          <Input type="number" placeholder="e.g. 80" value={data.hr} onChange={set('hr')} />
        </Field>
        <Field label="RR (breaths/min)" required error={errors?.rr}>
          <Input type="number" placeholder="e.g. 18" value={data.rr} onChange={set('rr')} />
        </Field>
        <Field label="Temp (°C)" required error={errors?.temp}>
          <Input type="number" step="0.1" placeholder="e.g. 36.5" value={data.temp} onChange={set('temp')} />
        </Field>
        <Field label="O2 Sat (%)" required error={errors?.o2}>
          <Input type="number" placeholder="e.g. 98" value={data.o2} onChange={set('o2')} />
        </Field>
      </div>

      <div className="bg-blue-50 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">GCS Total</span>
          <span className="text-2xl font-bold text-blue-700 min-w-[40px] text-right">
            {data.gcs || '—'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Eyes', sub: 'E  (1–4)', key: 'gcsE', max: 4 },
            { label: 'Verbal', sub: 'V  (1–5)', key: 'gcsV', max: 5 },
            { label: 'Motor', sub: 'M  (1–6)', key: 'gcsM', max: 6 },
          ].map(({ label, sub, key, max }) => (
            <div key={key} className="flex flex-col gap-1">
              <div className="text-center">
                <span className="text-xs font-semibold text-gray-700 block">{label}</span>
                <span className="text-xs text-gray-500">{sub}</span>
              </div>
              <Input
                type="number"
                min={1}
                max={max}
                placeholder="—"
                value={data[key]}
                onChange={(e) => handleGCSComponent(key, e.target.value)}
                className="text-center px-1"
              />
              {errors?.[key] && <p className="text-xs text-red-500 text-center">Req.</p>}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500">Component scores auto-sum to GCS total</p>
      </div>
    </div>
  )
}
