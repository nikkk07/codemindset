'use client';

import { useSyncExternalStore } from 'react';
import { hasLumiChat } from '@/lib/visit';

const noopSubscribe = () => () => {};

/**
 * Shown only when this tab has a chat with Lumi: lets the visitor attach it to the enquiry (ticked
 * by default, so we don't ask them to repeat themselves) or leave it out.
 */
export function ChatConsent() {
  const show = useSyncExternalStore(noopSubscribe, hasLumiChat, () => false);
  if (!show) return null;
  return (
    <label className="check">
      <input type="checkbox" name="attachChat" value="yes" defaultChecked />
      <span>Attach my chat with Lumi, so you don’t have to repeat yourself</span>
    </label>
  );
}
