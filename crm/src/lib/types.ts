export type Role = 'admin' | 'staff' | 'client';
export type LeadStage = 'new' | 'contacted' | 'quote_sent' | 'won' | 'lost';
export type LeadSource = 'website' | 'whatsapp' | 'call' | 'referral' | 'social' | 'other';
export type ProjectStage = 'planning' | 'in_progress' | 'review' | 'delivered' | 'maintenance' | 'on_hold';
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void';
export type PayMethod = 'upi' | 'bank' | 'cash' | 'card' | 'other';
export type Entity = 'lead' | 'client' | 'project' | 'quote' | 'invoice';

export interface Member {
  id: string; user_id: string | null; email: string; name: string | null;
  role: Role; client_id: string | null; active: boolean; created_at: string;
}
export interface Settings {
  company_name: string; address: string | null; phone: string | null; email: string | null;
  website: string | null; payment_details: string | null; quote_prefix: string;
  invoice_prefix: string; invoice_terms: string | null;
}
export interface Client {
  id: string; name: string; company: string | null; phone: string | null; email: string | null;
  address: string | null; gstin: string | null; notes: string | null; created_at: string;
}
export interface Lead {
  id: string; name: string; phone: string | null; email: string | null; company: string | null;
  service: string | null; source: LeadSource; message: string | null; stage: LeadStage;
  value_inr: number | null; next_follow_up: string | null; owner_id: string | null;
  lost_reason: string | null; client_id: string | null; page: string | null; created_at: string;
}
export interface Project {
  id: string; client_id: string; title: string; service: string | null; stage: ProjectStage;
  start_date: string | null; due_date: string | null; value_inr: number | null;
  description: string | null; created_at: string; clients?: { name: string } | null;
}
export interface Task {
  id: string; title: string; due_date: string | null; done: boolean; assignee_id: string | null;
  lead_id: string | null; client_id: string | null; project_id: string | null; created_at: string;
}
export interface Item { desc: string; qty: number; rate: number }
export interface Doc {
  id: string; number: string; client_id: string | null; status: string; issue_date: string;
  items: Item[]; discount_inr: number; total_inr: number; notes: string | null;
  created_at: string; clients?: { name: string } | null;
  // quote only
  lead_id?: string | null; valid_until?: string | null;
  // invoice only
  project_id?: string | null; quote_id?: string | null; due_date?: string | null;
}
export interface Payment {
  id: string; invoice_id: string; amount_inr: number; paid_on: string; method: PayMethod;
  reference: string | null;
}
export interface Activity {
  id: number; entity: Entity; entity_id: string; kind: string; body: string;
  author_id: string | null; created_at: string;
}

export const LEAD_STAGES: { id: LeadStage; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quote_sent', label: 'Quote sent' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
];
export const LEAD_SOURCES: LeadSource[] = ['website', 'whatsapp', 'call', 'referral', 'social', 'other'];
export const PROJECT_STAGES: { id: ProjectStage; label: string }[] = [
  { id: 'planning', label: 'Planning' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'review', label: 'In review' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'on_hold', label: 'On hold' },
];
export const SERVICES = [
  'Website', 'Web app', 'Mobile app', 'E-commerce', 'AI automation', 'SEO', 'Maintenance', 'Other',
];
