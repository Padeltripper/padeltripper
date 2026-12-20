import { NextRequest } from 'next/server';

export function isAdmin(id?: string) {
  return !!id && (process.env.PT_ADMIN_USER_IDS || '').split(',').some(value => value.trim().toLowerCase() === id.toLowerCase());
}

export async function identity(request: NextRequest, partner = false): Promise<string | null> {
  const token = request.cookies.get(partner ? 'pt_partner_token' : 'pt_dashboard_token')?.value;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !key) return null;
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: key, Authorization: 'Bearer ' + token },
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const { id } = await response.json();
    return typeof id === 'string' && id && isAdmin(id) !== partner ? id : null;
  } catch {
    return null;
  }
}
