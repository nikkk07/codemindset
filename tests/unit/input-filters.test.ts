import { describe, expect, it } from 'vitest';
import { cleanName, cleanPhone, nameProblem, phoneProblem } from '@/lib/enquiry/input';
import { readEnquiry, validateEnquiry } from '@/lib/enquiry/schema';

describe('name and phone typing filters', () => {
  it('keeps only letters (any language) and name punctuation in a name', () => {
    expect(cleanName('Ravi 56 Kumar!')).toBe('Ravi Kumar');
    expect(cleanName("D'Souza-Rao Jr.")).toBe("D'Souza-Rao Jr.");
    expect(cleanName('रवि कुमार')).toBe('रवि कुमार');
    expect(nameProblem('R')).not.toBe('');
    expect(nameProblem('Ravi')).toBe('');
  });

  it('keeps only digits and phone punctuation, with + only at the start', () => {
    expect(cleanPhone('41414jkjj')).toBe('41414');
    expect(cleanPhone('+91 98765-43210')).toBe('+91 98765-43210');
    expect(cleanPhone('98+765')).toBe('98765');
    expect(phoneProblem('98765')).not.toBe('');
    expect(phoneProblem('98765 43210')).toBe('');
    expect(phoneProblem('09876543210')).toBe('');
    expect(phoneProblem('+44 20 7946 0958')).toBe('');
    expect(phoneProblem('+44 12')).not.toBe('');
  });

  it('the server rejects digits in a name too', () => {
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('name', 'Ravi 56');
    fd.set('phone', '+91 98765 43210');
    const e = validateEnquiry(readEnquiry(fd), { serviceOptions: [] });
    expect(e.name).toBe('Use letters for your name.');
  });
});
