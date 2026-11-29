export const AUTOFILL_ATTRS = new Set([
  'data-1p-ignore',
  'data-lpignore',
  'data-bwignore',
  'data-form-type',
])

export function suppressAutofill(root: Element): () => void {
  const apply = () => {
    for (const form of root.querySelectorAll('form')) {
      if (!form.hasAttribute('autocomplete')) form.setAttribute('autocomplete', 'off')
      form.setAttribute('data-1p-ignore', '')
      form.setAttribute('data-lpignore', 'true')
      form.setAttribute('data-bwignore', '')
    }
    for (const el of root.querySelectorAll('input, textarea, select')) {
      const type = el.getAttribute('type')
      el.setAttribute('autocomplete', type === 'password' ? 'new-password' : 'off')
      el.setAttribute('data-1p-ignore', '')
      el.setAttribute('data-lpignore', 'true')
      el.setAttribute('data-bwignore', '')
      el.setAttribute('data-form-type', 'other')
    }
  }

  apply()
  const observer = new MutationObserver(apply)
  observer.observe(root, { childList: true, subtree: true })
  return () => observer.disconnect()
}
