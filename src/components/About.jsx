import { useState } from 'react'
import { DOCTOR, APP_NAME, APP_URL } from './../config'

export default function About({ onBack }) {
  const [shared, setShared] = useState(false)

  const handleShare = async () => {
    const url = APP_URL || window.location.href
    try {
      await navigator.share({ title: APP_NAME, text: `${APP_NAME} — neurology referral formatter by ${DOCTOR.name}`, url })
    } catch {
      try { await navigator.clipboard.writeText(url) } catch { /* ignore */ }
      setShared(true)
      setTimeout(() => setShared(false), 2000)
    }
  }

  return (
    <div className="flex flex-col min-h-svh bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm pt-safe">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={onBack}
            className="text-blue-600 text-sm font-medium min-h-[44px] flex items-center"
          >
            ← Back
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-gray-800">About {APP_NAME}</h1>
          <div className="w-12" />
        </div>
      </div>

      <div className="flex-1 px-5 py-6 flex flex-col gap-5 max-w-lg mx-auto w-full">
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-2">A structured referral framework</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {APP_NAME} is a clinical communication framework developed by {DOCTOR.name} to
            standardize how neurology referrals are made. It walks you through the exact
            information a neurologist needs to act on a referral — case type, timing, vitals,
            GCS, and neuro exam — and formats it into a clean message you can send in under
            a minute.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mt-3">
            Complete, structured referrals mean faster triage, fewer callbacks for missing
            details, and better outcomes for time-critical cases like stroke. The same
            framework is used as teaching material in referral and triage workshops.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-2">About the neurologist</h2>
          <p className="text-sm text-gray-800 font-semibold">{DOCTOR.name}</p>
          {DOCTOR.credentials && <p className="text-sm text-gray-600">{DOCTOR.credentials}</p>}
          {DOCTOR.clinic && <p className="text-sm text-gray-600 mt-1">📍 {DOCTOR.clinic}</p>}
          {DOCTOR.phone && <p className="text-sm text-gray-600 mt-1">📞 {DOCTOR.phone}</p>}
          {DOCTOR.messengerLink && (
            <a
              href={DOCTOR.messengerLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0084FF] text-white text-sm font-bold hover:bg-[#0070d8] transition-colors"
            >
              Message on Messenger
            </a>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Privacy</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Everything runs in your browser — nothing you type is uploaded or logged.
            A draft of the form you are working on is kept on this device only, so an
            accidental tab close doesn't lose your work; it is deleted when you start
            a new form.
          </p>
        </section>

        <button
          type="button"
          onClick={handleShare}
          className="w-full rounded-xl bg-blue-600 px-6 py-4 text-base font-semibold text-white hover:bg-blue-700 active:bg-blue-800 transition-colors min-h-[52px]"
        >
          {shared ? '✓ Link copied!' : `🔗 Share ${APP_NAME} with a colleague`}
        </button>
      </div>
    </div>
  )
}
