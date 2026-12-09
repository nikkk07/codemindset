import { addContext } from '../visit';
import { readEnquiry } from './schema';
import type { EnquiryState } from './state';

/** Browser side of the enquiry forms: posts the form to the Worker and returns its verdict. */
export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = readEnquiry(form);
  addContext(form);
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      body: form,
      headers: { accept: 'application/json' },
    });
    const state = (await res.json()) as EnquiryState;
    if (state && typeof state === 'object' && 'status' in state) return state;
  } catch {
    /* network error or a non-JSON reply: fall through */
  }
  return { status: 'error', reason: 'failed', values };
}
