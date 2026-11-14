import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { isProduction } from '@/lib/env';
import { BOT_UA, CRM_COLLECT } from '@/lib/crm-collect';

/**
 * Logs AI and search crawlers to the Social ScaleX CRM (Website → AI search: which pages each AI reads).
 * People pass straight through (one regex test); the bot's response is never delayed (sent after it, waitUntil).
 */
export function proxy(req: NextRequest, event: NextFetchEvent) {
  const ua = req.headers.get('user-agent') ?? '';
  if (isProduction() && BOT_UA.test(ua)) {
    const body = JSON.stringify({ h: req.nextUrl.hostname, p: req.nextUrl.pathname, ua: ua.slice(0, 300), bot: 1, c: req.headers.get('x-vercel-ip-country') ?? undefined });
    event.waitUntil(fetch(CRM_COLLECT, { method: 'POST', body, headers: { 'content-type': 'text/plain' }, signal: AbortSignal.timeout(3000) }).catch(() => undefined));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|favicon|icon|apple-icon|.*\\.(?:png|jpe?g|webp|avif|svg|gif|ico|woff2?|css|js|map|mp4|webm)$).*)'],
};
