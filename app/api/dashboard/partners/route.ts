import { NextRequest } from 'next/server';
import { identity, isAdmin } from '@/src/lib/access';
import { service, reply, localJson } from '@/src/lib/portal';
export const runtime = 'edge';

export async function GET(req: NextRequest) {
  if (!(await identity(req))) return reply(null, 403);
  const db = service();
  const partners = await db
    .from('pt_partners')
    .select('name,code,user_id,rate,kind')
    .order('name');
  if (partners.error) return reply(null, 503);
  const code = req.nextUrl.searchParams.get('code');
  const partner = partners.data.find((p) => p.code === code);
  if (!partner) return reply({ partners: partners.data });
  const bookings = await db
    .from('pt_booking_fees')
    .select('id,status,is_test,commission_base,locked_kind,locked_rate,end_date,holiday_status,completed,fee')
    .eq('referral_code', code)
    .order('id', { ascending: false });
  const summary = partner.user_id
    ? await db.rpc('pt_report', { account: partner.user_id })
    : null;
  if (bookings.error || summary?.error) return reply(null, 503);
  return reply({
    partners: partners.data,
    bookings: bookings.data,
    summary: summary?.data,
  });
}

const decimal = (v: unknown) =>
  typeof v === 'string' && /^\d{1,8}(\.\d{1,2})?$/.test(v);
export async function POST(req: NextRequest) {
  const admin = await identity(req);
  if (!admin || !localJson(req)) return reply(null, 403);
  const b = await req.json().catch(() => null);
  const code = typeof b?.code === 'string' ? b.code.trim().toUpperCase() : '';
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) return reply(null, 400);
  const db = service();
  let result;
  switch (b.action) {
    case 'create':
      if (typeof b.name !== 'string') return reply(null, 400);
      result = await db
        .from('pt_partners')
        .insert({ code, name: b.name.trim(), kind: 'percent', rate: 0 });
      break;
    case 'terms': {
      const user_id =
        typeof b.user_id === 'string' ? b.user_id.trim().toLowerCase() : null;
      if (
        user_id === null ||
        (user_id !== '' && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(user_id)) ||
        isAdmin(user_id) ||
        !decimal(b.rate) || (b.kind === 'percent' && Number(b.rate) > 100) ||
        !['fixed', 'percent'].includes(b.kind)
      )
        return reply(null, 400);
      result = await db
        .from('pt_partners')
        .update({ user_id: user_id || null, kind: b.kind, rate: b.rate })
        .eq('code', code)
        .select('code')
        .single();
      break;
    }
    case 'payment':
      if (!decimal(b.amount) || Number(b.amount) <= 0 || typeof b.reference !== 'string' || !b.reference.trim())
        return reply(null, 400);
      result = await db
        .from('pt_commission_payments')
        .insert({
          code,
          amount: b.amount,
          reference: b.reference.trim(),
          recorded_by: admin,
        });
      break;
    case 'booking':
      if (
        !Number.isSafeInteger(b.id) ||
        typeof b.test !== 'boolean' || 'base' in b
      )
        return reply(null, 400);
      result = await db
        .from('quotations')
        .update({ is_test: b.test })
        .eq('id', b.id)
        .eq('referral_code', code)
        .select('id')
        .single();
      break;
    default:
      return reply(null, 400);
  }
  return result.error ? reply(null, 409) : reply({ ok: true });
}
