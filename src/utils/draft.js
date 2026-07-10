// Device-local draft persistence so an accidental tab close or crash doesn't
// lose a half-completed form. Data never leaves the device; drafts are cleared
// when the user starts a new form.

export function loadDraft(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const draft = JSON.parse(raw)
    if (!draft || typeof draft !== 'object' || !draft.data) return null
    return draft
  } catch {
    return null
  }
}

export function saveDraft(key, step, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ step, data, savedAt: Date.now() }))
  } catch {
    // Storage full or unavailable (private mode) — the app still works, just without drafts.
  }
}

export function clearDraft(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}
