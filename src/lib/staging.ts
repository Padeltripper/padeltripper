// Project addresses are public. No credentials belong here.
const pilot = 'https://uhdeqzcqrkcxlvvqfdye.supabase.co';

export function mailKey(url?: string, key?: string) {
  return url?.replace(/\/+$/, '').toLowerCase() === pilot ? 'PT_STAGING_NO_MAIL' : key;
}
