import { crmConfigured, queueLead, readCrmConfig, saveLead, type QueueKV } from './crm';
import { composeEnquiryEmail, deliverEnquiry, readMailerConfig } from './mailer';
import {
  budgetLabel,
  contactPrefLabel,
  existingLabels,
  getServiceOptions,
  labelFor,
  timeframeLabel,
} from './options';
import { readEnquiry, validateEnquiry } from './schema';
import { checkSpam } from './spam';
import type { EnquiryState } from './state';

/** Browser-supplied JSON: parsed defensively; the CRM checks every field again. */
const parseJson = (v: string | undefined): unknown => {
  try {
    return v ? (JSON.parse(v) as unknown) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Validates, spam-checks and delivers one enquiry — into the CRM and by email (the 3-step project form or the quick callback
 * form, told apart by the "kind" field). Runs in the Cloudflare Worker behind POST /api/enquiry.
 */
export async function processEnquiry(
  form: FormData,
  env: NodeJS.ProcessEnv,
  queue?: QueueKV,
): Promise<EnquiryState> {
  const input = readEnquiry(form);
  // Values echoed back to the form on error.
  const values = input;
  const serviceOptions = getServiceOptions(env);

  const errors = validateEnquiry(input, { serviceOptions: serviceOptions.map((o) => o.value) });
  if (Object.keys(errors).length > 0) return { status: 'invalid', errors, values };

  const spam = checkSpam(form, input.message);
  if (spam.spam) {
    console.warn(`[enquiry] rejected: ${spam.reason}`);
    return { status: 'error', reason: 'blocked', values };
  }

  const email = composeEnquiryEmail({
    ...input,
    serviceLabel: input.service ? labelFor(serviceOptions, input.service) : 'Not specified',
    timeframeLabel: timeframeLabel(input.timeframe),
    contactPrefLabel: contactPrefLabel(input.contactPref),
  });

  const mailer = readMailerConfig(env);
  const crm = readCrmConfig(env as unknown as Record<string, unknown>);
  const lead = {
    name: input.name || (input.form === 'estimate' ? 'Price Maker visitor' : ''),
    phone: input.phone || input.whatsapp,
    email: input.email,
    company: input.company,
    service: input.service ? labelFor(serviceOptions, input.service).replace(/\s*\(.*\)$/, '') : '',
    message:
      input.form === 'estimate'
        ? [input.plan, input.message].filter(Boolean).join('\n\n').slice(0, 2000)
        : input.kind === 'callback'
          ? ''
          : input.message,
    page: input.source,
    ref: `web-${crypto.randomUUID()}`,
    whatsapp: input.onWhatsapp === 'no' ? input.whatsapp : '',
    contactPref: input.contactPref,
    callAtIso: input.callAtIso,
    form: input.form === 'call' || input.form === 'estimate' ? input.form : input.kind,
    details: {
      timeframe: timeframeLabel(input.timeframe),
      budget: budgetLabel(input.budget ?? ''),
      location: input.location ?? '',
      existing: existingLabels(input.existing),
      ...(input.form === 'estimate' && input.estimate
        ? { estimate: parseJson(input.estimate) }
        : {}),
    },
    attribution: parseJson(input.ctx),
    lumiChat: parseJson(input.lumiChat),
  };

  // Save to the CRM and send the email at the same time; either one reaching us is a success.
  const [saved, sent] = await Promise.all([
    saveLead(lead, crm),
    deliverEnquiry({ ...email, replyTo: input.email || undefined }, mailer),
  ]);
  if (saved.ok || sent.ok) {
    if (!saved.ok && saved.reason === 'failed') await queueLead(queue, lead);
    return { status: 'success' };
  }

  // Neither went through: park it for the hourly retry, so the enquiry is not lost.
  if (crmConfigured(crm) && saved.reason === 'failed' && (await queueLead(queue, lead))) {
    console.warn('[enquiry] CRM unavailable; queued for retry');
    return { status: 'success' };
  }

  // Log the failure class only: never the enquiry content.
  console.error(
    `[enquiry] not delivered: crm=${saved.ok ? 'ok' : saved.reason} email=${sent.reason}`,
  );
  const nothingSetUp = !crmConfigured(crm) && sent.reason === 'not-configured';
  return { status: 'error', reason: nothingSetUp ? 'not-configured' : 'failed', values };
}
