import { useState } from 'react'
import { SecondaryButton } from './ui'
import { DOCTOR, APP_NAME, APP_URL } from '../config'

function copyToClipboard(text) {
  return navigator.clipboard.writeText(text).catch(() => {
    // Fallback for older mobile browsers
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  })
}

export default function MessagePreview({ message, onStartNew, newLabel = 'Start New Referral' }) {
  const [copied, setCopied] = useState(false)
  const [shared, setShared] = useState(false)

  const handleCopy = async () => {
    await copyToClipboard(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    const url = APP_URL || window.location.href
    try {
      await navigator.share({ title: APP_NAME, text: `${APP_NAME} — neurology referral formatter by ${DOCTOR.name}`, url })
    } catch {
      await copyToClipboard(url)
      setShared(true)
      setTimeout(() => setShared(false), 2000)
    }
  }

  return (
    <div className="flex flex-col gap-4 mt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Message Preview</h2>
        <span className="text-xs text-gray-500">Live preview</span>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 overflow-x-auto">
        <pre className="text-sm text-gray-800 whitespace-pre-wrap font-mono leading-relaxed">
          {message}
        </pre>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className={`w-full rounded-xl px-6 py-4 text-base font-semibold transition-all min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          copied
            ? 'bg-green-600 text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
        }`}
      >
        {copied ? '✓ Copied!' : '📋 Copy Message'}
      </button>

      {/* Send to the doctor */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">📨</span>
          <span className="text-sm font-semibold text-blue-800">Send this referral to {DOCTOR.name}</span>
        </div>
        <ol className="flex flex-col gap-2">
          {[
            'Tap "Copy Message" above to copy the text.',
            'Open the chat below, paste, and send.',
            'Send any CT scan images or videos in the same chat.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="shrink-0 w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <span className="text-sm text-blue-900 leading-snug">{step}</span>
            </li>
          ))}
        </ol>
        {DOCTOR.messengerLink && (
          <a
            href={DOCTOR.messengerLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-[#0084FF] text-white text-base font-bold hover:bg-[#0070d8] active:bg-[#005db5] transition-colors min-h-[52px]"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.914 1.385 5.52 3.563 7.237V22l3.254-1.793c.87.24 1.79.37 2.742.37C17.523 20.577 22 16.432 22 11.243 22 6.145 17.523 2 12 2zm1.22 12.378l-2.72-2.9-5.31 2.9 5.835-6.193 2.79 2.9 5.24-2.9-5.835 6.193z"/>
            </svg>
            Open Messenger
          </a>
        )}
        {DOCTOR.viberLink && (
          <a
            href={DOCTOR.viberLink}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-[#7360F2] text-white text-base font-bold hover:bg-[#5f4dd0] active:bg-[#4f3fb5] transition-colors min-h-[52px]"
          >
            💬 Open Viber
          </a>
        )}
      </div>

      <SecondaryButton onClick={onStartNew}>
        {newLabel}
      </SecondaryButton>

      <button
        type="button"
        onClick={handleShare}
        aria-live="polite"
        className="text-sm font-medium text-blue-600 hover:text-blue-700 min-h-[44px] inline-flex items-center justify-center px-4 self-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {shared ? '✓ Link copied!' : `🔗 Share ${APP_NAME} with a colleague`}
      </button>
    </div>
  )
}
