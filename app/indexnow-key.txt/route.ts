// IndexNow key (Bing, Yandex, Seznam …): kept in the Social ScaleX CRM; search engines read it here before trusting a ping.
export const revalidate = 3600;

export async function GET() {
  const r = await fetch('https://crm.socialscalex.in/api/indexnow-key?domain=codemindset.in', {
    next: { revalidate: 3600 },
  }).catch(() => null);
  if (!r || !r.ok) return new Response('not configured', { status: 404 });
  return new Response((await r.text()).trim(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
