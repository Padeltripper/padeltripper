// Partner attribution is separate from optional advertising attribution.
const key = 'pt_ref';
const valid = /^[A-Z0-9_-]{3,32}$/;

export function getPartnerReferral(): string {
  if (typeof window === 'undefined') return '';
  const code = new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase();
  if (code) {
    if (!valid.test(code)) return '';
    try { window.sessionStorage.setItem(key, code); } catch { /* The current URL still works. */ }
    return code;
  }
  try {
    const saved = window.sessionStorage.getItem(key) || '';
    return valid.test(saved) ? saved : '';
  } catch { return ''; }
}
