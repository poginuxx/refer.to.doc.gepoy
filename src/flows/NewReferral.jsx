import { useState, useRef, useEffect } from 'react'
import { StepProgress, Field, Input, Textarea, SegmentedControl, SectionTitle, PrimaryButton, SecondaryButton } from '../components/ui'
import VitalSignsStep from '../components/VitalSignsStep'
import NeuroExamStep from '../components/NeuroExamStep'
import MessagePreview from '../components/MessagePreview'
import { formatReferral } from '../utils/formatMessage'
import { loadDraft, saveDraft, clearDraft } from '../utils/draft'

const DRAFT_KEY = 'nr-draft-referral'

const TOTAL_STEPS = 6
const STEP_LABELS = ['Patient & Referral', 'Assessment', 'History', 'Vital Signs', 'Physical Exam', 'Labs & Plans']

function now() {
  const d = new Date()
  // Format as datetime-local value: YYYY-MM-DDTHH:mm
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function initData() {
  return {
    // Step 1
    patientName: '', age: '', sex: 'M', ward: '', ric: '', referredBy: '', institution: '', dateTime: now(),
    // Step 2
    assessment: '', nihss: '',
    // Step 3
    cc: '', hpi: '', pmhx: '', pshx: '',
    // Step 4
    bpSys: '', bpDia: '', hr: '', rr: '', temp: '', o2: '',
    gcs: '', gcsE: '', gcsV: '', gcsM: '',
    // Step 5
    pe: '',
    motorRUE: '', motorLUE: '', motorRLE: '', motorLLE: '',
    sensory: '',
    pupilRmm: '', pupilRreact: 'Reactive', pupilLmm: '', pupilLreact: 'Reactive',
    facialAsymmetry: 'None',
    nuchalRigidity: '-', kernigs: '-', brudzinski: '-',
    babinskiR: '-', babinskiL: '-',
    // Step 6
    cbc: '', electrolytes: '', imaging: '', plans: '',
  }
}

function validate(step, data) {
  const errors = {}
  if (step === 1) {
    if (!data.patientName.trim()) errors.patientName = 'Required'
    if (!data.age) errors.age = 'Required'
    if (!data.ward.trim()) errors.ward = 'Required'
    if (!data.ric.trim()) errors.ric = 'Required'
    if (!data.referredBy.trim()) errors.referredBy = 'Required'
    if (!data.dateTime) errors.dateTime = 'Required'
  }
  if (step === 2) {
    if (!data.assessment.trim()) errors.assessment = 'Required'
  }
  if (step === 3) {
    if (!data.cc.trim()) errors.cc = 'Required'
    if (!data.hpi.trim()) errors.hpi = 'Required'
    if (!data.pmhx.trim()) errors.pmhx = 'Required'
    if (!data.pshx.trim()) errors.pshx = 'Required'
  }
  if (step === 4) {
    if (!data.bpSys) errors.bpSys = 'Required'
    if (!data.bpDia) errors.bpDia = 'Required'
    if (!data.hr) errors.hr = 'Required'
    if (!data.rr) errors.rr = 'Required'
    if (!data.temp) errors.temp = 'Required'
    if (!data.o2) errors.o2 = 'Required'
    if (!data.gcsE) errors.gcsE = 'Required'
    if (!data.gcsV) errors.gcsV = 'Required'
    if (!data.gcsM) errors.gcsM = 'Required'
  }
  if (step === 5) {
    if (!data.pe.trim()) errors.pe = 'Required'
    if (data.motorRUE === '') errors.motorRUE = 'Required'
    if (data.motorLUE === '') errors.motorLUE = 'Required'
    if (data.motorRLE === '') errors.motorRLE = 'Required'
    if (data.motorLLE === '') errors.motorLLE = 'Required'
  }
  if (step === 6) {
    if (!data.plans.trim()) errors.plans = 'Required'
  }
  return errors
}

export default function NewReferral({ onHome }) {
  const [draft] = useState(() => loadDraft(DRAFT_KEY))
  const [step, setStep] = useState(() => draft?.step ?? 1)
  const [data, setData] = useState(() => (draft ? { ...initData(), ...draft.data } : initData()))
  const [errors, setErrors] = useState({})
  const [showValidation, setShowValidation] = useState(false)
  const previewRef = useRef(null)

  useEffect(() => {
    saveDraft(DRAFT_KEY, step, data)
  }, [step, data])

  const update = (key, val) => setData((d) => ({ ...d, [key]: val }))

  const goNext = () => {
    const errs = validate(step, data)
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

  const message = formatReferral(data)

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
          <h1 className="flex-1 text-center text-base font-bold text-gray-800">📋 New Referral</h1>
          <div className="w-12" />
        </div>
        <StepProgress current={step} total={TOTAL_STEPS} labels={STEP_LABELS} />
      </div>

      {/* Form */}
      <div className="flex-1 px-4 py-5 flex flex-col gap-4 max-w-lg mx-auto w-full">
        <div key={step} className="step-fade">
          {step === 1 && <Step1 data={data} onChange={update} errors={showValidation ? errors : {}} />}
          {step === 2 && <Step2 data={data} onChange={update} errors={showValidation ? errors : {}} />}
          {step === 3 && <Step3 data={data} onChange={update} errors={showValidation ? errors : {}} />}
          {step === 4 && <VitalSignsStep data={data} onChange={update} errors={showValidation ? errors : {}} />}
          {step === 5 && <Step5 data={data} onChange={update} errors={showValidation ? errors : {}} />}
          {step === 6 && <Step6 data={data} onChange={update} errors={showValidation ? errors : {}} />}
        </div>

        {showValidation && Object.keys(errors).length > 0 && (
          <p className="text-sm text-red-500 text-center">Please fill in all required fields above.</p>
        )}

        <div className="flex gap-3 mt-2">
          <SecondaryButton onClick={goBack} className="flex-1">
            Back
          </SecondaryButton>
          <PrimaryButton onClick={goNext} className="flex-1">
            {step === TOTAL_STEPS ? 'Preview Message' : 'Next →'}
          </PrimaryButton>
        </div>

        {step === TOTAL_STEPS && (
          <div ref={previewRef}>
            <MessagePreview
              message={message}
              onStartNew={() => { clearDraft(DRAFT_KEY); setData(initData()); setStep(1); onHome() }}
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
      <SectionTitle>Patient & Referral Info</SectionTitle>
      <Field label="Patient Name" hint="Lastname, Firstname" required error={errors.patientName}>
        <Input placeholder="e.g. Dela Cruz, Juan" value={data.patientName} onChange={set('patientName')} />
      </Field>
      <div className="flex gap-3">
        <Field label="Age" required error={errors.age} className="w-24 shrink-0">
          <Input type="number" placeholder="30" value={data.age} onChange={set('age')} />
        </Field>
        <Field label="Sex" required className="flex-1">
          <SegmentedControl options={['M', 'F']} value={data.sex} onChange={(v) => onChange('sex', v)} />
        </Field>
      </div>
      <Field label="Ward / Location" required error={errors.ward}>
        <Input placeholder="e.g. ASU, MICU, Ward 3B" value={data.ward} onChange={set('ward')} />
      </Field>
      <Field label="Resident-in-Charge (RIC)" required error={errors.ric}>
        <Input placeholder="Attending's name" value={data.ric} onChange={set('ric')} />
      </Field>
      <Field label="Referring Resident" required error={errors.referredBy}>
        <Input placeholder="Your name" value={data.referredBy} onChange={set('referredBy')} />
      </Field>
      <Field label="Institution / Department" hint="optional">
        <Input placeholder="e.g. R1MC Internal Medicine" value={data.institution} onChange={set('institution')} />
      </Field>
      <Field label="Date & Time" required error={errors.dateTime}>
        <Input type="datetime-local" value={data.dateTime} onChange={set('dateTime')} />
      </Field>
    </div>
  )
}

function Step2({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>Assessment</SectionTitle>
      <Field label="Assessment / Diagnosis" required error={errors.assessment}>
        <Textarea
          rows={4}
          placeholder="e.g. CVD infarct RMCA territory; Hypertensive Emergency"
          value={data.assessment}
          onChange={set('assessment')}
        />
      </Field>
      <Field label="NIHSS Score" hint="optional">
        <Input type="number" min={0} max={42} placeholder="0–42" value={data.nihss} onChange={set('nihss')} />
      </Field>
    </div>
  )
}

function Step3({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>History</SectionTitle>
      <Field label="Chief Complaint" required error={errors.cc}>
        <Input placeholder="e.g. Sudden onset weakness" value={data.cc} onChange={set('cc')} />
      </Field>
      <Field label="History of Present Illness (HPI)" required error={errors.hpi}>
        <Textarea rows={4} placeholder="Describe the HPI..." value={data.hpi} onChange={set('hpi')} />
      </Field>
      <Field label="Past Medical History (PMHx)" hint="use + positive, - negative" required error={errors.pmhx}>
        <Textarea rows={3} placeholder="e.g. +HPN, +DM2, -heart disease" value={data.pmhx} onChange={set('pmhx')} />
      </Field>
      <Field label="Personal & Social History (PSHx)" required error={errors.pshx}>
        <Textarea rows={3} placeholder="e.g. Non-smoker, occasional alcohol..." value={data.pshx} onChange={set('pshx')} />
      </Field>
    </div>
  )
}

function Step5({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-5">
      <SectionTitle>Physical Exam</SectionTitle>
      <Field label="General Physical Exam" required error={errors.pe}>
        <Textarea
          rows={4}
          placeholder="AS, PPC / SCE, CBS / AP, NRRR, no murmur / Soft, non-tender abd / No edema"
          value={data.pe}
          onChange={set('pe')}
        />
      </Field>
      <div className="border-t border-gray-100 pt-4">
        <NeuroExamStep data={data} onChange={onChange} errors={errors} />
      </div>
    </div>
  )
}

function Step6({ data, onChange, errors }) {
  const set = (key) => (e) => onChange(key, e.target.value)
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle>Labs, Imaging & Plans</SectionTitle>
      <Field label="CBC" hint="optional">
        <Textarea rows={2} placeholder="e.g. WBC 10, Hgb 114, Hct 0.34, Plt 372" value={data.cbc} onChange={set('cbc')} />
      </Field>
      <Field label="Electrolytes" hint="optional">
        <Textarea rows={2} placeholder="e.g. Na 133, K 5, Cl 98, Crea 10.5" value={data.electrolytes} onChange={set('electrolytes')} />
      </Field>
      <Field label="Imaging / Other Diagnostics" hint="optional">
        <Textarea rows={3} placeholder="e.g. CT findings, ECG, CXR..." value={data.imaging} onChange={set('imaging')} />
      </Field>
      <Field label="Plans" required error={errors.plans}>
        <Textarea rows={4} placeholder="Management plans..." value={data.plans} onChange={set('plans')} />
      </Field>
    </div>
  )
}
