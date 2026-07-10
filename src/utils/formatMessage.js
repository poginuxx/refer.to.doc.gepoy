import { DOCTOR, APP_NAME } from '../config'

// Branding footer appended to every generated message. Empty config fields are omitted.
function brandFooterLines() {
  const lines = ['─────────────────────']
  lines.push(`🧠 Referral to: ${DOCTOR.name}${DOCTOR.credentials ? ` · ${DOCTOR.credentials}` : ''}`)
  if (DOCTOR.clinic) lines.push(`📍 ${DOCTOR.clinic}`)
  if (DOCTOR.phone) lines.push(`📞 ${DOCTOR.phone}`)
  lines.push(`Generated via ${APP_NAME}`)
  return lines
}

function referredByLine(name, institution, placeholder) {
  const who = name || placeholder
  return `Referred by: ${who}${institution?.trim() ? ` · ${institution.trim()}` : ''}`
}

export function formatDateTime(dtString) {
  if (!dtString) return '[Date & Time]'
  const d = new Date(dtString)
  if (isNaN(d)) return dtString
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function formatDateTimeShort(dtString) {
  if (!dtString) return null
  const d = new Date(dtString)
  if (isNaN(d)) return dtString
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).replace(',', '')
}

export function formatNurseReferral(data) {
  const ph = (label) => `[${label}]`
  const opt = (val) => (val && val.trim() ? val.trim() : '—')

  const name = data.patientName?.trim() || ph('Patient Name')
  const age = data.age || ph('age')
  const sex = data.sex || ph('sex')
  const ward = data.ward?.trim() || ph('ward')

  const caseType = data.caseType || ph('case type')

  let caseLines = ''
  if (data.caseType === 'Stroke') {
    const ictus = formatDateTimeShort(data.ictus) || ph('ictus time')
    const ctScan = formatDateTimeShort(data.ctScan) || ph('CT scan time')
    caseLines = `Ictus: ${ictus}\nCT Scan done: ${ctScan}\n`
  } else if (data.caseType === 'Seizures / Epilepsy') {
    const seizureType = data.seizureType || ph('seizure type')
    const duration = data.seizureDuration?.trim() || ph('duration')
    const episodes = data.seizureEpisodes || ph('episodes')
    const knownEpileptic = data.knownEpileptic !== undefined ? (data.knownEpileptic ? 'Yes' : 'No') : ph('known epileptic')
    const aeds = opt(data.aeds)
    caseLines = `Seizure type: ${seizureType}\nDuration: ${duration}\nEpisodes: ${episodes}\nKnown epileptic: ${knownEpileptic}\nAEDs: ${aeds}\n`
  } else if (data.caseType === 'Decreased Sensorium') {
    const e = data.gcsE || ph('E')
    const v = data.gcsV || ph('V')
    const m = data.gcsM || ph('M')
    caseLines = `GCS breakdown: E${e} V${v} M${m}\n`
  } else if (data.caseType === 'Other') {
    const desc = data.otherDescription?.trim() || ph('case description')
    caseLines = `Description: ${desc}\n`
  }

  const otherConcerns = opt(data.otherConcerns)

  const chiefComplaint = data.chiefComplaint?.trim() || ph('chief complaint')
  const sys = data.bpSys || ph('sys')
  const dia = data.bpDia || ph('dia')
  const hr = data.heartRate || ph('HR')
  const rr = data.respRate || ph('RR')
  const temp = data.temperature || ph('Temp')
  const o2 = data.o2Sat || ph('O2 Sat')
  const gcs = data.gcsTotalClinical || ph('GCS')
  const meds = data.medications?.trim() || ph('medications')

  const referredBy = referredByLine(data.referringStaff?.trim(), data.institution, ph('referring staff'))
  const referralDt = formatDateTime(data.referralDatetime)

  return `📋 NEUROLOGY REFERRAL
─────────────────────
👤 PATIENT INFO
${name} | Age: ${age} | Sex: ${sex}
Ward: ${ward}

🧠 REASON FOR REFERRAL
Primary: ${caseType}
${caseLines}Other concerns: ${otherConcerns}

🩺 CLINICAL INFO
Chief Complaint: ${chiefComplaint}
BP: ${sys}/${dia} | HR: ${hr} | RR: ${rr} | Temp: ${temp}°C | O2 Sat: ${o2}% | GCS: ${gcs}
Medications: ${meds}

📍 REFERRAL INFO
${referredBy}
Date & Time: ${referralDt}

${brandFooterLines().join('\n')}
`
}

export function formatReferral(data) {
  const lines = []

  lines.push('📋 NEUROLOGY REFERRAL')
  lines.push('─────────────────────')

  lines.push('👤 PATIENT')
  lines.push(`${data.patientName || '[Patient Name]'} | ${data.age || '[Age]'}/${data.sex || '[Sex]'}`)
  lines.push(`Ward: ${data.ward || '[Ward/Location]'}`)
  lines.push(`RIC: ${data.ric || '[RIC]'}`)
  lines.push(referredByLine(data.referredBy, data.institution, '[Referring Resident]'))
  lines.push(`Date & Time: ${formatDateTime(data.dateTime)}`)

  lines.push('')
  lines.push('🩺 ASSESSMENT')
  lines.push(data.assessment || '[Assessment/Diagnosis]')
  if (data.nihss !== '' && data.nihss !== undefined && data.nihss !== null) {
    lines.push(`NIHSS: ${data.nihss}`)
  }

  lines.push('')
  lines.push('📝 HISTORY')
  lines.push(`CC: ${data.cc || '[Chief Complaint]'}`)
  lines.push(`HPI: ${data.hpi || '[HPI]'}`)
  lines.push(`PMHx: ${data.pmhx || '[PMHx]'}`)
  lines.push(`PSHx: ${data.pshx || '[PSHx]'}`)

  lines.push('')
  lines.push('📊 VITAL SIGNS')
  lines.push(`BP: ${data.bpSys || '[SBP]'}/${data.bpDia || '[DBP]'} | HR: ${data.hr || '[HR]'} | RR: ${data.rr || '[RR]'} | Temp: ${data.temp || '[Temp]'}°C | O2: ${data.o2 || '[O2]'}%`)
  lines.push(`GCS: ${data.gcs || '[GCS]'} (E${data.gcsE || '?'}V${data.gcsV || '?'}M${data.gcsM || '?'})`)

  lines.push('')
  lines.push('🔬 PHYSICAL EXAM')
  lines.push(data.pe || '[PE]')

  lines.push('')
  lines.push('🧠 NEURO EXAM')
  lines.push(`Motor: RUE ${data.motorRUE ?? '[?]'}/5 | LUE ${data.motorLUE ?? '[?]'}/5 | RLE ${data.motorRLE ?? '[?]'}/5 | LLE ${data.motorLLE ?? '[?]'}/5`)
  if (data.sensory) lines.push(`Sensory: ${data.sensory}`)
  lines.push(`Pupils: R ${data.pupilRmm || '[?]'}mm ${data.pupilRreact || '[?]'} | L ${data.pupilLmm || '[?]'}mm ${data.pupilLreact || '[?]'}`)
  lines.push(`Facial asymmetry: ${data.facialAsymmetry || 'None'}`)
  lines.push(`Nuchal rigidity: ${data.nuchalRigidity || '-'}  Kernig's: ${data.kernigs || '-'}  Brudzinski: ${data.brudzinski || '-'}`)
  lines.push(`Babinski: R ${data.babinskiR || '-'} | L ${data.babinskiL || '-'}`)

  lines.push('')
  lines.push('🧪 LABS & IMAGING')
  if (data.cbc) lines.push(`CBC: ${data.cbc}`)
  if (data.electrolytes) lines.push(`Electrolytes: ${data.electrolytes}`)
  if (data.imaging) lines.push(`Imaging: ${data.imaging}`)
  if (!data.cbc && !data.electrolytes && !data.imaging) lines.push('[No labs/imaging entered]')

  lines.push('')
  lines.push('📋 PLANS')
  lines.push(data.plans || '[Plans]')

  lines.push('')
  lines.push(...brandFooterLines())

  return lines.join('\n')
}

export function formatUpdate(data) {
  const lines = []

  lines.push('🔄 PATIENT UPDATE')
  lines.push('─────────────────────')

  lines.push('👤 PATIENT')
  lines.push(`${data.patientName || '[Patient Name]'} | ${data.age || '[Age]'}/${data.sex || '[Sex]'}`)
  lines.push(`Ward: ${data.ward || '[Ward/Location]'}`)
  lines.push(`RIC: ${data.ric || '[RIC]'}`)
  lines.push(referredByLine(data.referredBy, data.institution, '[Referring Resident]'))
  lines.push(`Date & Time: ${formatDateTime(data.dateTime)}`)

  lines.push('')
  lines.push('⚡ UPDATE / EVENT')
  lines.push(data.updateEvent || '[Update/Event]')

  lines.push('')
  lines.push('📊 VITAL SIGNS')
  lines.push(`BP: ${data.bpSys || '[SBP]'}/${data.bpDia || '[DBP]'} | HR: ${data.hr || '[HR]'} | RR: ${data.rr || '[RR]'} | Temp: ${data.temp || '[Temp]'}°C | O2: ${data.o2 || '[O2]'}%`)
  lines.push(`GCS: ${data.gcs || '[GCS]'} (E${data.gcsE || '?'}V${data.gcsV || '?'}M${data.gcsM || '?'})`)

  lines.push('')
  lines.push('🧠 NEURO EXAM')
  lines.push(`Motor: RUE ${data.motorRUE ?? '[?]'}/5 | LUE ${data.motorLUE ?? '[?]'}/5 | RLE ${data.motorRLE ?? '[?]'}/5 | LLE ${data.motorLLE ?? '[?]'}/5`)
  if (data.sensory) lines.push(`Sensory: ${data.sensory}`)
  lines.push(`Pupils: R ${data.pupilRmm || '[?]'}mm ${data.pupilRreact || '[?]'} | L ${data.pupilLmm || '[?]'}mm ${data.pupilLreact || '[?]'}`)
  lines.push(`Facial asymmetry: ${data.facialAsymmetry || 'None'}`)
  lines.push(`Nuchal rigidity: ${data.nuchalRigidity || '-'}  Kernig's: ${data.kernigs || '-'}  Brudzinski: ${data.brudzinski || '-'}`)
  lines.push(`Babinski: R ${data.babinskiR || '-'} | L ${data.babinskiL || '-'}`)

  if (data.includeNewLabs) {
    lines.push('')
    lines.push('🧪 NEW LABS / IMAGING')
    if (data.cbc) lines.push(`CBC: ${data.cbc}`)
    if (data.electrolytes) lines.push(`Electrolytes: ${data.electrolytes}`)
    if (data.imaging) lines.push(`Imaging: ${data.imaging}`)
    if (!data.cbc && !data.electrolytes && !data.imaging) lines.push('[No labs/imaging entered]')
  }

  lines.push('')
  lines.push('📋 PLANS')
  lines.push(data.plans || '[Plans]')

  lines.push('')
  lines.push(...brandFooterLines())

  return lines.join('\n')
}
