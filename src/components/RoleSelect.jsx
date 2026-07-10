import { DOCTOR } from './../config'

export default function RoleSelect({ onSelectNurse, onSelectResident, onAbout }) {
  return (
    <div className="flex flex-col min-h-svh bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-safe-10 pb-6 text-center">
        <div className="text-4xl mb-2">🧠</div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">NeuroReferral</h1>
        <p className="text-sm text-gray-500 mt-1">Neurology Referral Message Formatter</p>
        <p className="text-xs text-gray-500 mt-1">
          By {DOCTOR.name}{DOCTOR.credentials ? ` · ${DOCTOR.credentials}` : ''}
        </p>
      </div>

      {/* Role cards */}
      <div className="flex-1 flex flex-col justify-center gap-4 px-5 py-8 max-w-lg mx-auto w-full">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest text-center mb-2">
          Which best describes you?
        </p>

        <button
          type="button"
          onClick={onSelectNurse}
          className="group bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-left hover:border-blue-400 hover:shadow-md transition-all active:scale-[0.98]"
        >
          <div className="text-3xl mb-3">💉</div>
          <div className="text-xl font-bold text-gray-900 mb-1">Nurse</div>
          <div className="text-sm text-gray-500 leading-relaxed">
            Quick 4-step referral — patient info, case type, vitals, and preview. Ready to paste into Viber or Messenger.
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="text-xs font-semibold text-blue-600">Continue as Nurse</span>
            <span className="text-blue-600 text-sm">→</span>
          </div>
        </button>

        <button
          type="button"
          onClick={onSelectResident}
          className="group bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-left hover:border-blue-400 hover:shadow-md transition-all active:scale-[0.98]"
        >
          <div className="text-3xl mb-3">🩺</div>
          <div className="text-xl font-bold text-gray-900 mb-1">Medical Resident</div>
          <div className="text-sm text-gray-500 leading-relaxed">
            Full structured referral or patient update — assessment, history, complete neuro exam, labs, and plans.
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="text-xs font-semibold text-blue-600">Continue as Resident</span>
            <span className="text-blue-600 text-sm">→</span>
          </div>
        </button>
      </div>

      <div className="pb-8 text-center flex flex-col gap-2">
        {onAbout && (
          <button
            type="button"
            onClick={onAbout}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 min-h-[44px] inline-flex items-center justify-center self-center px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          >
            About this tool
          </button>
        )}
        <p className="text-xs text-gray-500">Outputs plain text for Viber or Messenger · All data stays on your device</p>
      </div>
    </div>
  )
}
