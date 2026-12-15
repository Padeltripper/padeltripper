import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { identity, isAdmin } from '@/src/lib/access';
import { service, reply, localJson } from '@/src/lib/portal';
export const runtime = 'edge';

async function report(id: string) {
  const db = service();
  const { data, error } = await db.rpc('pt_report', { account: id });
  if (error) return reply(null, 503);
  if (!data) return reply(null, 403);
  const { data: rows, error: rowError } = await db.from('quotations')
    .select('id,full_name,num_participants,status,events(start_date,end_date,status)')
    .eq('referral_code', data.code).eq('is_test', false)
    .order('id', { ascending: false });
  const { data: fees, error: feeError } = await db.from('pt_booking_fees')
    .select('id,booked,completed,fee,holiday_status')
    .eq('referral_code', data.code).eq('is_test', false);
  if (rowError || feeError) return reply(null, 503);
  const byId = new Map(fees.map(f => [f.id, f]));
  const history = rows.flatMap(q => {
    const f = byId.get(q.id);
    if (!f || /TEST/i.test(q.status || '')) return [];
    const event = Array.isArray(q.events) ? q.events[0] : q.events;
    const cancelled = /CANCEL/i.test(q.status || '') || /CANCEL/i.test(f.holiday_status || '');
    return [{ id: q.id, name: q.full_name, players: q.num_participants,
      start: event?.start_date ?? null, end: event?.end_date ?? null,
      status: cancelled ? 'Cancelled' : f.booked ? 'Confirmed' : 'Enquiry',
      fee: !cancelled && f.booked ? f.fee : null,
      commissionStatus: cancelled ? 'Not payable' : !f.booked ? 'Awaiting confirmation' :
        f.fee == null ? 'Awaiting review' : f.completed ? 'Earned' : 'Awaiting holiday completion' }];
  });
  return reply({ ...data, history });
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
