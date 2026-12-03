import { composeEnquiryEmail, deliverEnquiry, readMailerConfig } from './mailer';
import { contactPrefLabel, getServiceOptions, labelFor, timeframeLabel } from './options';
import { readEnquiry, validateEnquiry } from './schema';
import { checkSpam } from './spam';
import type { EnquiryState } from './state';

/**
 * Validates, spam-checks and delivers one enquiry (the 3-step project form or the quick callback
 * form, told apart by the "kind" field). Runs in the Cloudflare Worker behind POST /api/enquiry.
 */
export async function processEnquiry(
  form: FormData,
  env: NodeJS.ProcessEnv,
): Promise<EnquiryState> {
  const input = readEnquiry(form);
  // Values echoed back to the form on error; consent must be given again explicitly.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { consent: _consent, ...values } = input;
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
    serviceLabel: labelFor(serviceOptions, input.service),
    timeframeLabel: timeframeLabel(input.timeframe),
    contactPrefLabel: contactPrefLabel(input.contactPref),
  });

  const result = await deliverEnquiry(
    { ...email, replyTo: input.email || undefined },
    readMailerConfig(env),
  );
  if (result.ok) return { status: 'success' };

  // Log the failure class only: never the enquiry content.
  console.error(`[enquiry] delivery failed: ${result.reason}`);
  return {
    status: 'error',
    reason: result.reason === 'not-configured' ? 'not-configured' : 'failed',
    values,
  };
}
