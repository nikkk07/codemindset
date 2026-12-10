/**
 * Enquiry validation shared by the browser and the server.
 * Two forms use it: the 2-step project form (/contact/) and the quick callback form (home page).
 * Only a name and a phone number are required; everything else is optional, so nobody is held up.
 * Written without a validation library to keep the client bundle small; covered by unit tests.
 */

export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  company: { max: 120 },
  message: { min: 20, max: 2000 },
  phoneDigits: { min: 8, max: 15 },
} as const;

export const TIMEFRAMES = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '1-3-months', label: 'In 1 to 3 months' },
  { value: 'later', label: 'Later / just exploring' },
] as const;

export const EXISTING = [
  { value: 'website', label: 'A website' },
  { value: 'crm', label: 'A CRM or sales tool' },
  { value: 'spreadsheets', label: 'Spreadsheets' },
  { value: 'software', label: 'Other software' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'nothing', label: 'Nothing yet' },
] as const;

export const BUDGETS = [
  { value: 'under-25k', label: 'Under ₹25,000' },
  { value: '25k-1l', label: '₹25,000 to ₹1 lakh' },
  { value: '1l-3l', label: '₹1 to 3 lakh' },
  { value: '3l-10l', label: '₹3 to 10 lakh' },
  { value: '10l-plus', label: 'Above ₹10 lakh' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const;

export const CONTACT_PREFS = [
  { value: 'call', label: 'Call' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
] as const;

export const NOT_SURE_SERVICE = 'not-sure';

export type FormKind = 'project' | 'callback';

export type FieldName =
  | 'service'
  | 'message'
  | 'existing'
  | 'timeframe'
  | 'name'
  | 'phone'
  | 'onWhatsapp'
  | 'whatsapp'
  | 'email'
  | 'company'
  | 'contactPref'
  | 'budget'
  | 'location';

export interface EnquiryInput {
  kind: FormKind;
  service: string;
  message: string;
  existing: string[];
  timeframe: string;
  name: string;
  phone: string;
  /** Is the phone number on WhatsApp? 'yes', 'no' or '' (not asked). */
  onWhatsapp: string;
  /** A separate WhatsApp number, when the phone number is not on WhatsApp. */
  whatsapp: string;
  email: string;
  company: string;
  contactPref: string;
  /** Page the form was sent from (for attribution). */
  source: string;
  /** A call request's chosen time (ISO, UTC), from the call scheduler. */
  callAtIso?: string;
  /** Budget range (one of BUDGETS), optional. */
  budget?: string;
  /** City and state, optional. */
  location?: string;
  /** 'call' when sent by Lumi's call scheduler. */
  form?: string;
  /** A Price Maker plan (JSON), sent with form 'estimate'. */
  estimate?: string;
  /** The same plan as readable text. */
  plan?: string;
  /** Visit context from the browser (JSON): first and latest visit source, device, pages seen. */
  ctx?: string;
  /** The visitor's Lumi chat (JSON), only when they left "attach my chat" ticked. */
  lumiChat?: string;
}

export type FieldErrors = Partial<Record<FieldName, string>>;

export interface ValidationContext {
  serviceOptions: readonly string[];
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

const clean = (v: unknown) =>
  typeof v === 'string'
    ? v
        .replace(/\u0000/g, '')
        .replace(/\r\n?/g, '\n')
        .trim()
    : '';
const oneLine = (v: unknown) => clean(v).replace(/\s+/g, ' ');

export function readEnquiry(form: FormData): EnquiryInput {
  return {
    kind: form.get('kind') === 'callback' ? 'callback' : 'project',
    service: oneLine(form.get('service')),
    message: clean(form.get('message')),
    existing: form
      .getAll('existing')
      .filter((v): v is string => typeof v === 'string')
      .map((v) => v.trim()),
    timeframe: oneLine(form.get('timeframe')),
    name: oneLine(form.get('name')),
    phone: oneLine(form.get('phone')),
    onWhatsapp: oneLine(form.get('onWhatsapp')),
    whatsapp: oneLine(form.get('whatsapp')),
    email: oneLine(form.get('email')).toLowerCase(),
    company: oneLine(form.get('company')),
    contactPref: oneLine(form.get('contactPref')),
    source: oneLine(form.get('source')).slice(0, 200),
    budget: oneLine(form.get('budget')),
    location: oneLine(form.get('location')).slice(0, 160),
    form: form.get('form') === 'call' ? 'call' : form.get('form') === 'estimate' ? 'estimate' : '',
    estimate: clean(form.get('estimate')).slice(0, 6000),
    plan: clean(form.get('plan')).slice(0, 2000),
    ctx: clean(form.get('ctx')).slice(0, 4000),
    lumiChat: form.get('attachChat') === 'yes' ? clean(form.get('lumiChat')).slice(0, 20000) : '',
    callAtIso: (() => {
      const v = oneLine(form.get('callAtIso')).slice(0, 40);
      return v && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : '';
    })(),
  };
}

const phoneError = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return !/^[+()\d\s-]+$/.test(phone) ||
    digits.length < LIMITS.phoneDigits.min ||
    digits.length > LIMITS.phoneDigits.max
    ? 'Enter a phone number with 8 to 15 digits, for example +91 98765 43210.'
    : null;
};

export function validateEnquiry(input: EnquiryInput, ctx: ValidationContext): FieldErrors {
  const e: FieldErrors = {};

  // What they need is optional: an unknown value is the only error.
  if (input.service && !ctx.serviceOptions.includes(input.service))
    e.service = 'Choose an option from the list.';

  // A Price Maker plan sent straight to WhatsApp needs no name or phone: the plan ID links it.
  if (input.form === 'estimate' && input.kind === 'callback' && !input.phone) {
    if (input.name.length > LIMITS.name.max)
      e.name = `Keep your name under ${LIMITS.name.max} characters.`;
    return e;
  }
  if (input.name.length < LIMITS.name.min) e.name = 'Enter your name.';
  else if (/\d/.test(input.name) || (input.name.match(/\p{L}/gu)?.length ?? 0) < 2)
    e.name = 'Use letters for your name.';
  else if (input.name.length > LIMITS.name.max)
    e.name = `Keep your name under ${LIMITS.name.max} characters.`;

  const pe = input.phone
    ? phoneError(input.phone)
    : input.kind === 'callback'
      ? 'Enter your phone or WhatsApp number so we can call you back.'
      : 'Enter your phone number so we can reach you.';
  if (pe) e.phone = pe;

  if (input.kind === 'callback') return e;

  // Project form: everything below is optional and only checked when given.
  if (input.onWhatsapp && input.onWhatsapp !== 'yes' && input.onWhatsapp !== 'no')
    e.onWhatsapp = 'Choose Yes or No.';
  if (input.onWhatsapp === 'no' && input.whatsapp) {
    const we = phoneError(input.whatsapp);
    if (we) e.whatsapp = we;
  }
  if (input.message.length > LIMITS.message.max)
    e.message = `Keep the description under ${LIMITS.message.max} characters.`;
  if (input.existing.some((v) => !EXISTING.some((x) => x.value === v)))
    e.existing = 'Choose options from the list.';
  if (input.timeframe && !TIMEFRAMES.some((t) => t.value === input.timeframe))
    e.timeframe = 'Choose an option from the list.';
  if (input.email && (input.email.length > LIMITS.email.max || !EMAIL_RE.test(input.email)))
    e.email = 'Enter an email address in the format name@company.com.';
  if (input.company.length > LIMITS.company.max)
    e.company = `Keep the company name under ${LIMITS.company.max} characters.`;
  if (input.budget && !BUDGETS.some((b) => b.value === input.budget))
    e.budget = 'Choose an option from the list.';
  if ((input.location ?? '').length > 120) e.location = 'Keep the location under 120 characters.';
  if (input.contactPref && !CONTACT_PREFS.some((c) => c.value === input.contactPref))
    e.contactPref = 'Choose an option from the list.';
  if (input.contactPref === 'email' && !input.email && !e.email)
    e.email = 'Enter your email address, or choose another way to reach you.';

  return e;
}

/** Order used for the error summary and focus management. */
export const FIELD_ORDER: FieldName[] = [
  'service',
  'name',
  'phone',
  'onWhatsapp',
  'whatsapp',
  'email',
  'contactPref',
  'company',
  'location',
  'budget',
  'timeframe',
  'existing',
  'message',
];

/** The project form's two steps and the fields each one owns. */
export const INTAKE_STEPS: { id: string; label: string; title: string; fields: FieldName[] }[] = [
  {
    id: 'need',
    label: 'Need',
    title: 'What can we build for you?',
    fields: ['service'],
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'How can we reach you?',
    fields: [
      'name',
      'phone',
      'onWhatsapp',
      'whatsapp',
      'email',
      'contactPref',
      'company',
      'location',
      'budget',
      'timeframe',
      'existing',
      'message',
    ],
  },
];
