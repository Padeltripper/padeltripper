import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { identity, isAdmin } from '@/src/lib/access';
import { service, reply, localJson } from '@/src/lib/portal';
export const runtime = 'edge';

async function report(id: string) {
  const { data, error } = await service().rpc('pt_report', { account: id });
  if (error) return reply(null, 503);
  return data ? reply(data) : reply(null, 403);
}
export async function GET(req: NextRequest) {
  const id = await identity(req, true);
  return id ? report(id) : reply(null, 401);
}
export async function POST(req: NextRequest) {
  if (!localJson(req)) return reply(null, 403);
  const body = await req.json().catch(() => null);
  const cookie = '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=';
  if (body?.logout === true) {
    const res = reply();
    res.headers.set('Set-Cookie', 'pt_partner_token=' + cookie + '0');
    return res;
  }
  if (typeof body?.email !== 'string' || typeof body.password !== 'string')
    return reply(null, 400);
  const auth = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data } = await auth.auth.signInWithPassword({
    email: body.email.trim(),
    password: body.password,
  });
  if (!data.session || isAdmin(data.user?.id)) return reply(null, 401);
  const res = await report(data.user.id);
  if (res.ok)
    res.headers.set(
      'Set-Cookie',
      'pt_partner_token=' +
        data.session.access_token +
        cookie +
        data.session.expires_in,
    );
  return res;
}
