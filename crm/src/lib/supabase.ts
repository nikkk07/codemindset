import { AuthClient } from '@supabase/auth-js';
import { PostgrestClient } from '@supabase/postgrest-js';

// Publishable values: safe in the browser. Row-level security in the database guards the data.
// Only the auth and database clients are loaded (not the full SDK) to keep the app small on mobile.
const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://kacexezczxuxdwmmoypg.supabase.co';
const key = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_0mAJr_vAC70phfBafD_YoQ_86d8yZLO';

const auth = new AuthClient({
  url: `${url}/auth/v1`,
  headers: { apikey: key },
  storageKey: 'cm-crm-auth',
  flowType: 'pkce',
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
});

const rest = new PostgrestClient(`${url}/rest/v1`, {
  headers: { apikey: key },
  fetch: async (input, init) => {
    const { data } = await auth.getSession();
    const headers = new Headers(init?.headers);
    if (data.session) headers.set('Authorization', `Bearer ${data.session.access_token}`);
    return fetch(input, { ...init, headers });
  },
});

export type Session = NonNullable<Awaited<ReturnType<typeof auth.getSession>>['data']['session']>;

export const db = {
  auth,
  from: (table: string) => rest.from(table),
  rpc: (fn: string, args?: Record<string, unknown>) => rest.rpc(fn, args),
};
