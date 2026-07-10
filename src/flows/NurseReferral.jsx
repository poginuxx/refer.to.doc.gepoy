import { useState, useRef, useEffect } from 'react'
import { StepProgress, Field, Input, Textarea, SegmentedControl, SectionTitle, PrimaryButton, SecondaryButton } from '../components/ui'
import MessagePreview from '../components/MessagePreview'
import { formatNurseReferral } from '../utils/formatMessage'
import { loadDraft, saveDraft, clearDraft } from '../utils/draft'

const DRAFT_KEY = 'nr-draft-nurse'

const TOTAL_STEPS = 4
const STEP_LABELS = ['Patient Info', 'Referral Reason', 'Clinical Info', 'Preview & Send']

const CASE_TYPES = [
  'Stroke',
  'Seizures / Epilepsy',
  'Decreased Sensorium',
  'Neuroclearance',
  'Headache',
  'Weakness / Paralysis',
  'Meningitis / CNS Infection',
  "Parkinson's / Movement Disorder",
  'Other',
]

function now() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function initData() {
  return {
    // Step 1
    patientName: '', age: '', sex: '', ward: '',
    // Step 2
    caseType: '', otherDescription: '', ictus: '', ctScan: '',
    seizureType: '', seizureDuration: '', seizureEpisodes: '', knownEpileptic: undefined, aeds: '',
    gcsE: '', gcsV: '', gcsM: '',
    otherConcerns: '',
    // Step 3
    chiefComplaint: '', bpSys: '', bpDia: '', heartRate: '', respRate: '',
    temperature: '', o2Sat: '', gcsTotalClinical: '', medications: '',
    // Step 4
    referringStaff: '', institution: '', referralDatetime: now(),
  }
}

function validate(step, data) {
  const errors = {}
  if (step === 1) {
    if (!data.patientName.trim()) errors.patientName = 'Required'
    if (!data.age) errors.age = 'Required'
    if (!data.sex) errors.sex = 'Required'
    if (!data.ward.trim()) errors.ward = 'Required'
  }
  if (step === 2) {
    if (!data.caseType) {
      errors.caseType = 'Please select a case type'
    } else if (data.caseType === 'Other') {
      if (!data.otherDescription.trim()) errors.otherDescription = 'Please describe the case'
    } else if (data.caseType === 'Stroke') {
      if (!data.ictus) errors.ictus = 'Required'
      if (!data.ctScan) errors.ctScan = 'Required'
    } else if (data.caseType === 'Seizures / Epilepsy') {
      if (!data.seizureType) errors.seizureType = 'Required'
      if (!data.seizureDuration.trim()) errors.seizureDuration = 'Required'
      if (!data.seizureEpisodes) errors.seizureEpisodes = 'Required'
      if (data.knownEpileptic === undefined) errors.knownEpileptic = 'Please indicate yes or no'
    } else if (data.caseType === 'Decreased Sensorium') {
      if (!data.gcsE) errors.gcsE = 'Required'
      if (!data.gcsV) errors.gcsV = 'Required'
      if (!data.gcsM) errors.gcsM = 'Required'
    }
  }
  if (step === 3) {
    if (!data.chiefComplaint.trim()) errors.chiefComplaint = 'Required'
    if (!data.bpSys) errors.bpSys = 'Required'
    if (!data.bpDia) errors.bpDia = 'Required'
    if (!data.heartRate) errors.heartRate = 'Required'
    if (!data.respRate) errors.respRate = 'Required'
    if (!data.temperature) errors.temperature = 'Required'
    if (!data.o2Sat) errors.o2Sat = 'Required'
    if (data.caseType !== 'Decreased Sensorium' && !data.gcsTotalClinical) {
      errors.gcsTotalClinical = 'Required'
    }
    if (!data.medications.trim()) errors.medications = 'Required (enter "None" if none)'
  }
  if (step === 4) {
    if (!data.referringStaff.trim()) errors.referringStaff = 'Required'
    if (!data.referralDatetime) errors.referralDatetime = 'Required'
  }
  return errors
}

export default function NurseReferral({ onHome }) {
  const [draft] = useState(() => loadDraft(DRAFT_KEY))
  const [step, setStep] = useState(() => draft?.step ?? 1)
  const [data, setData] = useState(() => (draft ? { ...initData(), ...draft.data } : initData()))
  const [errors, setErrors] = useState({})
  const [showValidation, setShowValidation] = useState(false)
  const previewRef = useRef(null)

  useEffect(() => {
    saveDraft(DRAFT_KEY, step, data)
  }, [step, data])

  const update = (key, val) => {
    setData((d) => {
      const next = { ...d, [key]: val }
      // Clear case-specific fields when switching case type
      if (key === 'caseType') {
        next.otherDescription = ''
        next.ictus = ''
        next.ctScan = ''
        next.seizureType = ''
        next.seizureDuration = ''
        next.seizureEpisodes = ''
        next.knownEpileptic = undefined
        next.aeds = ''
        next.gcsE = ''
        next.gcsV = ''
        next.gcsM = ''
        if (val !== 'Decreased Sensorium') next.gcsTotalClinical = ''
      }
      return next
    })
  }

  const goNext = () => {
    const errs = validate(step, effectiveData)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setShowValidation(true)
      return
    }
    setErrors({})
    setShowValidation(false)
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
      window.scrollTo(0, 0)
    } else {
      setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }

  const goBack = () => {
    setErrors({})
    setShowValidation(false)
    if (step > 1) { setStep(step - 1); window.scrollTo(0, 0) }
    else onHome()
  }

  // GCS total auto-derives from the E/V/M breakdown for Decreased Sensorium
  const isDecreasedSensorium = data.caseType === 'Decreased Sensorium'
  const gcsAutoTotal = isDecreasedSensorium
    ? (parseInt(data.gcsE) || 0) + (parseInt(data.gcsV) || 0) + (parseInt(data.gcsM) || 0)
    : null
  const effectiveData = isDecreasedSensorium
    ? { ...data, gcsTotalClinical: gcsAutoTotal > 0 ? String(gcsAutoTotal) : '' }
    : data

  const message = formatNurseReferral(effectiveData)
  const shownErrors = showValidation ? errors : {}

  return (
    <div className="flex flex-col min-h-svh bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm pt-safe">
        <div className="flex items-center gap-3 px-4 pt-3">
          <button
            type="button"
            onClick={goBack}
            className="text-blue-600 text-sm font-medium min-h-[44px] flex items-center"
          >
            ← Back
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-gray-800">💉 Nurse Referral</h1>
          <div className="w-12" />
        </div>
        <StepProgress current={step} total={TOTAL_STEPS} labels={STEP_LABELS} />
      </div>

      {/* Form */}
      <div className="flex-1 px-4 py-5 flex flex-col gap-4 max-w-lg mx-auto w-full">
        <div key={step} className="step-fade">
          {step === 1 && <Step1 data={data} onChange={update} errors={shownErrors} />}
          {step === 2 && <Step2 data={data} onChange={update} errors={shownErrors} />}
          {step === 3 && (
            <Step3
              data={effectiveData}
              onChange={update}
              errors={shownErrors}
              isDecreasedSensorium={isDecreasedSensorium}
            />
          )}
          {step === 4 && <Step4 data={data} onChange={update} errors={shownErrors} />}
        </div>

        {showValidation && Object.keys(errors).length > 0 && (
          <p className="text-sm text-red-500 text-center">Please fill in all required fields above.</p>
        )}

        <div className="flex gap-3 mt-2">
          <SecondaryButton onClick={goBack} className="flex-1">
            Back
          </SecondaryButton>
          {step < TOTAL_STEPS && (
            <PrimaryButton onClick={goNext} className="flex-1">
              Next →
            </PrimaryButton>
          )}
        </div>

        {step === TOTAL_STEPS && (
          <div ref={previewRef}>
            <MessagePreview
              message={message}
              onStartNew={() => { clearDraft(DRAFT_KEY); setData(initData()); setStep(1); window.scrollTo(0, 0) }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function Step1({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>👤 Patient Info</SectionTitle>
      <Field label="Patient Name" hint="Lastname, Firstname" required error={errors.patientName}>
        <Input placeholder="e.g. Dela Cruz, Juan" value={data.patientName} onChange={set('patientName')} />
      </Field>
      <div className="flex gap-3">
        <Field label="Age" required error={errors.age} className="w-24 shrink-0">
          <Input type="number" min={0} placeholder="30" value={data.age} onChange={set('age')} />
        </Field>
        <Field label="Sex" required error={errors.sex} className="flex-1">
          <SegmentedControl options={['M', 'F']} value={data.sex} onChange={(v) => onChange('sex', v)} />
        </Field>
      </div>
      <Field label="Ward / Location" required error={errors.ward}>
        <Input placeholder="e.g. ER, Ward 3B, ICU" value={data.ward} onChange={set('ward')} />
      </Field>
    </div>
  )
}

function Step2({ data, onChange, errors }) {
  const gcsTotal =
    (parseInt(data.gcsE) || 0) + (parseInt(data.gcsV) || 0) + (parseInt(data.gcsM) || 0)

  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>🧠 Reason for Referral</SectionTitle>

      <Field label="Primary Case Type" required error={errors.caseType}>
        <div className="grid grid-cols-2 gap-2">
          {CASE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onChange('caseType', type)}
              aria-pressed={data.caseType === type}
              className={`min-h-[52px] px-3 py-2.5 rounded-lg text-sm font-medium text-center border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                data.caseType === type
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-blue-50 hover:border-blue-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </Field>

      {data.caseType === 'Other' && (
        <Field label="Case Description" required error={errors.otherDescription}>
          <Input placeholder="Describe the case" value={data.otherDescription} onChange={(e) => onChange('otherDescription', e.target.value)} />
        </Field>
      )}

      {data.caseType === 'Stroke' && (
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col gap-4">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Stroke Details</p>
          <Field label="Ictus / Time of Onset" required error={errors.ictus}>
            <Input type="datetime-local" value={data.ictus} onChange={(e) => onChange('ictus', e.target.value)} />
          </Field>
          <Field label="Date & Time of CT Scan" required error={errors.ctScan}>
            <Input type="datetime-local" value={data.ctScan} onChange={(e) => onChange('ctScan', e.target.value)} />
          </Field>
        </div>
      )}

      {data.caseType === 'Seizures / Epilepsy' && (
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col gap-4">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Seizure Details</p>
          <Field label="Seizure Type" required error={errors.seizureType}>
            <SegmentedControl
              options={['Generalized', 'Focal', 'Unknown']}
              value={data.seizureType}
              onChange={(v) => onChange('seizureType', v)}
            />
          </Field>
          <Field label="Duration" required error={errors.seizureDuration}>
            <Input placeholder='e.g. "2 minutes"' value={data.seizureDuration} onChange={(e) => onChange('seizureDuration', e.target.value)} />
          </Field>
          <Field label="Number of Episodes" required error={errors.seizureEpisodes}>
            <Input type="number" min={1} placeholder="e.g. 3" value={data.seizureEpisodes} onChange={(e) => onChange('seizureEpisodes', e.target.value)} />
          </Field>
          <Field label="Known Epileptic?" required error={errors.knownEpileptic}>
            <div className="w-32">
              <SegmentedControl
                options={['Yes', 'No']}
                value={data.knownEpileptic === undefined ? '' : data.knownEpileptic ? 'Yes' : 'No'}
                onChange={(v) => onChange('knownEpileptic', v === 'Yes')}
              />
            </div>
          </Field>
          <Field label="AEDs Currently Taken" hint="optional">
            <Input placeholder="e.g. Phenytoin, Valproate" value={data.aeds} onChange={(e) => onChange('aeds', e.target.value)} />
          </Field>
        </div>
      )}

      {data.caseType === 'Decreased Sensorium' && (
        <div className="bg-blue-50 rounded-xl p-4 flex flex-col gap-3">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">GCS Breakdown</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'E (1–4)', key: 'gcsE', max: 4 },
              { label: 'V (1–5)', key: 'gcsV', max: 5 },
              { label: 'M (1–6)', key: 'gcsM', max: 6 },
            ].map(({ label, key, max }) => (
              <Field key={key} label={label} required error={errors[key]}>
                <Input
                  type="number"
                  min={1}
                  max={max}
                  placeholder="—"
                  value={data[key]}
                  onChange={(e) => onChange(key, e.target.value)}
                  className="text-center px-1"
                />
              </Field>
            ))}
          </div>
          {(data.gcsE || data.gcsV || data.gcsM) && (
            <div className="bg-white rounded-lg px-4 py-3 text-center border border-blue-200">
              <span className="text-sm text-gray-500">GCS Total: </span>
              <span className="text-2xl font-bold text-blue-600">{gcsTotal || '—'}</span>
              <span className="text-sm text-gray-500 ml-1">/ 15</span>
            </div>
          )}
        </div>
      )}

      <Field label="Other / Secondary Concerns" hint="optional">
        <Textarea rows={3} placeholder="Any additional concerns..." value={data.otherConcerns} onChange={(e) => onChange('otherConcerns', e.target.value)} />
      </Field>
    </div>
  )
}

function Step3({ data, onChange, errors, isDecreasedSensorium }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>🩺 Clinical Info</SectionTitle>

      <Field label="Chief Complaint" required error={errors.chiefComplaint}>
        <Textarea rows={3} placeholder="Describe the chief complaint..." value={data.chiefComplaint} onChange={set('chiefComplaint')} />
      </Field>

      <div className="flex gap-3 items-end">
        <Field label="BP Systolic" required error={errors.bpSys} className="flex-1">
          <Input type="number" min={0} max={300} placeholder="e.g. 130" value={data.bpSys} onChange={set('bpSys')} />
        </Field>
        <div className="pb-3 text-xl font-light text-gray-500">/</div>
        <Field label="BP Diastolic" required error={errors.bpDia} className="flex-1">
          <Input type="number" min={0} max={200} placeholder="e.g. 80" value={data.bpDia} onChange={set('bpDia')} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="HR (bpm)" required error={errors.heartRate}>
          <Input type="number" min={0} placeholder="e.g. 80" value={data.heartRate} onChange={set('heartRate')} />
        </Field>
        <Field label="RR (breaths/min)" required error={errors.respRate}>
          <Input type="number" min={0} placeholder="e.g. 18" value={data.respRate} onChange={set('respRate')} />
        </Field>
        <Field label="Temp (°C)" required error={errors.temperature}>
          <Input type="number" step="0.1" min={30} max={45} placeholder="e.g. 36.5" value={data.temperature} onChange={set('temperature')} />
        </Field>
        <Field label="O2 Sat (%)" required error={errors.o2Sat}>
          <Input type="number" min={0} max={100} placeholder="e.g. 98" value={data.o2Sat} onChange={set('o2Sat')} />
        </Field>
      </div>

      {isDecreasedSensorium ? (
        <Field label="GCS Total (3–15)" hint="Auto from Step 2">
          <Input type="number" value={data.gcsTotalClinical} readOnly className="bg-gray-50 text-gray-600 cursor-default" />
        </Field>
      ) : (
        <Field label="GCS Total (3–15)" required error={errors.gcsTotalClinical}>
          <Input type="number" min={3} max={15} placeholder="e.g. 15" value={data.gcsTotalClinical} onChange={set('gcsTotalClinical')} />
        </Field>
      )}

      <Field label="Current Medications" hint='enter "None" if none' required error={errors.medications}>
        <Textarea rows={3} placeholder="List current medications..." value={data.medications} onChange={set('medications')} />
      </Field>
    </div>
  )
}

function Step4({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>📍 Referral Info</SectionTitle>
      <Field label="Referring Staff Name" required error={errors.referringStaff}>
        <Input placeholder="e.g. RN Maria Santos" value={data.referringStaff} onChange={set('referringStaff')} />
      </Field>
      <Field label="Institution / Unit" hint="optional">
        <Input placeholder="e.g. Ospital ng Maynila, ER" value={data.institution} onChange={set('institution')} />
      </Field>
      <Field label="Date & Time of Referral" required error={errors.referralDatetime}>
        <Input type="datetime-local" value={data.referralDatetime} onChange={set('referralDatetime')} />
      </Field>
    </div>
  )
}
