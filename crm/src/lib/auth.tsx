import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { db, type Session } from './supabase';
import type { Member } from './types';

interface AuthState {
  ready: boolean;
  session: Session | null;
  member: Member | null;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthState>({ ready: false, session: null, member: null, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async (s: Session | null) => {
      setSession(s);
      if (!s) { setMember(null); setReady(true); return; }
      // Links this Google account to its invite (by email) the first time, then reads the role.
      await db.rpc('claim_membership');
      const { data } = await db.from('members').select('*').eq('user_id', s.user.id).eq('active', true).maybeSingle();
      if (alive) { setMember((data as Member) ?? null); setReady(true); }
    };
    db.auth.getSession().then(({ data }) => load(data.session));
    const { data: sub } = db.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') void load(s);
      else if (event === 'TOKEN_REFRESHED') setSession(s);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signOut = async () => { await db.auth.signOut(); setMember(null); setSession(null); };
  return <Ctx.Provider value={{ ready, session, member, signOut }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
export const useIsAdmin = () => useAuth().member?.role === 'admin';
