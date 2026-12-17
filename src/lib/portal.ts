import { createClient } from '@supabase/supabase-js';

export function service() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export function reply(data: unknown = null, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
export function localJson(req: Request) {
  return (
    req.headers.get('origin') === new URL(req.url).origin &&
    req.headers.get('content-type')?.split(';')[0] === 'application/json'
  );
}
