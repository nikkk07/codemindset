/**
 * Typing filters for people's names and phone numbers. They remove characters that can never be
 * right while the visitor types (digits in a name, letters in a phone number), keep the caret in
 * place, and set the field's validity so the green tick only shows for a usable value.
 * The server checks the same rules again (lib/enquiry/schema.ts).
 */

/** Letters in any language, combining marks, spaces, dots, apostrophes and hyphens. */
export const cleanName = (v: string) =>
  v.replace(/[^\p{L}\p{M}\s.'’-]/gu, '').replace(/\s{2,}/g, ' ');
/** Digits, spaces, brackets and hyphens, with one "+" allowed only at the start. */
export const cleanPhone = (v: string) => {
  const plus = v.trimStart().startsWith('+');
  return (plus ? '+' : '') + v.replace(/[^\d\s()-]/g, '');
};

export const nameProblem = (v: string) =>
  (v.match(/\p{L}/gu)?.length ?? 0) >= 2 ? '' : 'Enter your name.';

/**
 * With a "+" country code: 8 to 15 digits. Without one, an Indian number: 10 digits, or 11 to 13
 * when it starts with 0 or 91.
 */
export function phoneProblem(v: string) {
  const d = v.replace(/\D/g, '');
  if (v.trim().startsWith('+'))
    return d.length >= 8 && d.length <= 15 ? '' : 'Enter the full number with its country code.';
  if (d.length === 10) return '';
  if (/^(0\d{10}|91\d{10})$/.test(d)) return '';
  return 'Enter a 10-digit mobile number.';
}

function filter(
  e: React.FormEvent<HTMLInputElement>,
  clean: (v: string) => string,
  check: (v: string) => string,
) {
  const el = e.currentTarget;
  const before = el.value;
  const after = clean(before);
  if (after !== before) {
    // Keep the caret where the visitor was typing.
    const pos = (el.selectionStart ?? before.length) - (before.length - after.length);
    el.value = after;
    el.setSelectionRange(Math.max(0, pos), Math.max(0, pos));
  }
  el.setCustomValidity(after.trim() ? check(after) : '');
}

export const onNameInput = (e: React.FormEvent<HTMLInputElement>) =>
  filter(e, cleanName, nameProblem);
export const onPhoneInput = (e: React.FormEvent<HTMLInputElement>) =>
  filter(e, cleanPhone, phoneProblem);
