import { Field, Input, SectionTitle } from './ui'

function PupilRow({ side, mmKey, reactKey, data, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-semibold text-gray-700 w-5">{side}</span>
      <div className="flex-1">
        <Input
          type="number"
          min={1} max={9}
          placeholder="mm"
          value={data[mmKey] || ''}
          onChange={(e) => onChange(mmKey, e.target.value)}
        />
      </div>
      <span className="text-xs text-gray-500">mm</span>
      <div className="flex rounded-lg border border-gray-300 overflow-hidden flex-1">
        {['Reactive', 'Sluggish', 'Fixed'].map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(reactKey, opt)}
            aria-pressed={data[reactKey] === opt}
            aria-label={`${side} pupil ${opt.toLowerCase()}`}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${
              data[reactKey] === opt
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

function SignToggle({ label, valueKey, data, onChange }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-gray-500 text-center leading-tight">{label}</span>
      <div className="flex rounded-lg border border-gray-300 overflow-hidden w-full">
        {['+', '-'].map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(valueKey, opt)}
            aria-pressed={data[valueKey] === opt}
            aria-label={`${label} ${opt === '+' ? 'positive' : 'negative'}`}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${
              data[valueKey] === opt
                ? opt === '+'
                  ? 'bg-orange-500 text-white'
                  : 'bg-green-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function NeuroExamStep({ data, onChange, errors }) {
  const set = (key, val) => onChange(key, val)

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle>Neuro Exam</SectionTitle>

      {/* Motor */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Motor (0–5 each)</p>
        <div className="grid grid-cols-2 gap-3">
          {[['RUE', 'motorRUE'], ['LUE', 'motorLUE'], ['RLE', 'motorRLE'], ['LLE', 'motorLLE']].map(([label, key]) => (
            <Field key={key} label={label} required error={errors?.[key]}>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0} max={5}
                  placeholder="0–5"
                  value={data[key] ?? ''}
                  onChange={(e) => set(key, e.target.value)}
                />
                <span className="text-sm text-gray-500 shrink-0">/5</span>
              </div>
            </Field>
          ))}
        </div>
      </div>

      {/* Sensory */}
      <Field label="Sensory" hint="optional">
        <Input
          type="text"
          placeholder="e.g. Intact to light touch"
          value={data.sensory || ''}
          onChange={(e) => set('sensory', e.target.value)}
        />
      </Field>

      {/* Pupils */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Pupils</p>
        <div className="flex flex-col gap-2">
          <PupilRow side="R" mmKey="pupilRmm" reactKey="pupilRreact" data={data} onChange={set} />
          <PupilRow side="L" mmKey="pupilLmm" reactKey="pupilLreact" data={data} onChange={set} />
        </div>
      </div>

      {/* Facial asymmetry */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Facial Asymmetry</p>
        <div className="flex rounded-lg border border-gray-300 overflow-hidden">
          {['None', 'Present'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => set('facialAsymmetry', opt)}
              aria-pressed={data.facialAsymmetry === opt}
              className={`flex-1 py-3 text-base font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${
                data.facialAsymmetry === opt
                  ? opt === 'Present' ? 'bg-orange-500 text-white' : 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Meningeal signs */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Meningeal Signs</p>
        <div className="grid grid-cols-3 gap-3">
          <SignToggle label="Nuchal Rigidity" valueKey="nuchalRigidity" data={data} onChange={set} />
          <SignToggle label="Kernig's" valueKey="kernigs" data={data} onChange={set} />
          <SignToggle label="Brudzinski" valueKey="brudzinski" data={data} onChange={set} />
        </div>
      </div>

      {/* Babinski */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Babinski</p>
        <div className="grid grid-cols-2 gap-3">
          <SignToggle label="Right" valueKey="babinskiR" data={data} onChange={set} />
          <SignToggle label="Left" valueKey="babinskiL" data={data} onChange={set} />
        </div>
      </div>
    </div>
  )
}
