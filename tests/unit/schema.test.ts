import { describe, expect, it } from 'vitest';
import { readEnquiry, validateEnquiry, type EnquiryInput } from '@/lib/enquiry/schema';

const ctx = { serviceOptions: ['website-development', 'crm-whatsapp-integration', 'not-sure'] };
const project: EnquiryInput = {
  kind: 'project',
  service: 'website-development',
  message: 'Our enquiry spreadsheet is out of date and leads are missed.',
  existing: [],
  timeframe: '',
  name: 'Asha Rao',
  phone: '+91 98765 43210',
  email: '',
  company: '',
  contactPref: '',
  onWhatsapp: 'yes',
  whatsapp: '',
  source: '/contact/',
};
const callback: EnquiryInput = { ...project, kind: 'callback', message: '' };

describe('project enquiry', () => {
  it('accepts just a name and a phone number', () => {
    const bare = { ...project, service: '', message: '', onWhatsapp: '' };
    expect(validateEnquiry(bare, ctx)).toEqual({});
  });
  it('requires only a name and a phone number', () => {
    const e = validateEnquiry(
      { ...project, service: '', message: '', name: '', phone: '', email: 'asha@example.com' },
      ctx,
    );
    expect(Object.keys(e).sort()).toEqual(['name', 'phone']);
  });
  it('checks a separate WhatsApp number only when one is given', () => {
    expect(validateEnquiry({ ...project, onWhatsapp: 'no' }, ctx)).toEqual({});
    expect(
      validateEnquiry({ ...project, onWhatsapp: 'no', whatsapp: '12' }, ctx).whatsapp,
    ).toBeTruthy();
    expect(validateEnquiry({ ...project, onWhatsapp: 'maybe' }, ctx).onWhatsapp).toBeTruthy();
  });
  it('rejects malformed email addresses and implausible phone numbers', () => {
    for (const email of ['asha', 'asha@', 'asha@example', 'a b@example.com', '<x>@example.com'])
      expect(validateEnquiry({ ...project, email }, ctx).email).toBeTruthy();
    expect(validateEnquiry({ ...project, phone: '123' }, ctx).phone).toBeTruthy();
    expect(validateEnquiry({ ...project, phone: 'call me' }, ctx).phone).toBeTruthy();
  });
  it('asks for an email when the visitor prefers email but gave none', () => {
    expect(validateEnquiry({ ...project, contactPref: 'email' }, ctx).email).toBeTruthy();
    expect(validateEnquiry({ ...project, contactPref: 'whatsapp' }, ctx)).toEqual({});
  });
  it('rejects unknown options', () => {
    expect(
      validateEnquiry({ ...project, service: 'penetration-testing' }, ctx).service,
    ).toBeTruthy();
    expect(
      validateEnquiry({ ...project, existing: ['website', 'hacking'] }, ctx).existing,
    ).toBeTruthy();
    expect(validateEnquiry({ ...project, timeframe: 'yesterday' }, ctx).timeframe).toBeTruthy();
    expect(validateEnquiry({ ...project, contactPref: 'pigeon' }, ctx).contactPref).toBeTruthy();
  });
  it('caps the optional message length', () => {
    expect(validateEnquiry({ ...project, message: 'short' }, ctx).message).toBeUndefined();
    expect(validateEnquiry({ ...project, message: 'x'.repeat(2001) }, ctx).message).toBeTruthy();
  });
});

describe('callback request', () => {
  it('needs only name and phone', () => {
    expect(validateEnquiry(callback, ctx)).toEqual({});
  });
  it('requires a valid phone number', () => {
    expect(validateEnquiry({ ...callback, phone: '' }, ctx).phone).toMatch(/phone/);
    expect(validateEnquiry({ ...callback, phone: '12' }, ctx).phone).toBeTruthy();
  });
  it('still validates the name, and treats the service as optional', () => {
    const e = validateEnquiry({ ...callback, name: '', service: '' }, ctx);
    expect(Object.keys(e).sort()).toEqual(['name']);
  });
});

describe('readEnquiry', () => {
  it('normalises whitespace, lower-cases email and reads the form kind', () => {
    const f = new FormData();
    f.set('kind', 'callback');
    f.set('name', '  Asha   Rao ');
    f.set('email', ' ASHA@Example.COM ');
    f.set('message', 'line one\r\nline two\u0000');
    f.append('existing', 'website');
    f.append('existing', 'crm');
    f.set('onWhatsapp', 'no');
    f.set('whatsapp', ' +91 90000 00000 ');
    const r = readEnquiry(f);
    expect(r.kind).toBe('callback');
    expect(r.name).toBe('Asha Rao');
    expect(r.email).toBe('asha@example.com');
    expect(r.message).toBe('line one\nline two');
    expect(r.existing).toEqual(['website', 'crm']);
    expect(r.onWhatsapp).toBe('no');
    expect(r.whatsapp).toBe('+91 90000 00000');
  });
  it('defaults to a project enquiry', () => {
    expect(readEnquiry(new FormData()).kind).toBe('project');
  });
});
