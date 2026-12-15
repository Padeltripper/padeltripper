// Run only for this isolated preview, before next-on-pages.
const env = process.env;
const ref = 'uhdeqzcqrkcxlvvqfdye';
function check(ok, name) {
  if (!ok) throw Error('Preview stopped. Check ' + name);
}
const expectedUrl = 'https://' + ref + '.supabase.co';
const actualUrl = env.NEXT_PUBLIC_SUPABASE_URL;
console.log('Preview URL diagnostic: ' + (!actualUrl ? 'missing or empty' : actualUrl === expectedUrl ? 'exact match' : actualUrl.trim() === expectedUrl ? 'whitespace mismatch' : 'different value') + '; mail variable present: ' + Boolean(env.RESEND_API_KEY) + '; admin variable present: ' + Boolean(env.PT_ADMIN_USER_IDS));
check(actualUrl === expectedUrl, 'NEXT_PUBLIC_SUPABASE_URL');
check(env.RESEND_API_KEY === 'PT_STAGING_NO_MAIL', 'RESEND_API_KEY');
check(env.PT_ADMIN_USER_IDS === 'c81cb56a-1c8e-4cd9-8810-6b5288da3c8d', 'PT_ADMIN_USER_IDS');
// Legacy JWT payload checks catch mixed projects. Supabase verifies signatures.
for (const [name, role] of [['NEXT_PUBLIC_SUPABASE_ANON_KEY','anon'],['SUPABASE_SERVICE_ROLE_KEY','service_role']]) {
  let claims;
  try { claims = JSON.parse(Buffer.from(env[name].split('.')[1],'base64url').toString()); }
  catch { check(false,name); }
  check(claims.ref===ref && claims.role===role && claims.exp>Date.now()/1000,name);
}
console.log('Staging project, role labels, admin and mail settings checked');

// Validate signatures and effective permissions against the pinned origin.
// Never include response bodies, credentials or user details in build output.
async function read(path, key) {
  const response = await fetch('https://' + ref + '.supabase.co/rest/v1/' + path, {
    headers: { apikey: key, Authorization: 'Bearer ' + key },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  return response;
}
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = env.SUPABASE_SERVICE_ROLE_KEY;
check((await read('events?select=id&limit=1', anon)).ok, 'staging public access');
const fees = 'pt_booking_fees?select=id&limit=0';
check([401,403,404].includes((await read(fees, anon)).status), 'anonymous commission isolation');
check((await read(fees, service)).ok, 'staging commission migration and service key');
const partner = await read('pt_partners?select=user_id&code=eq.PADELRELAY', service);
check(partner.ok, 'staging partner permissions');
const rows = await partner.json();
check(rows.length === 1 && rows[0].user_id === '2db803b0-663d-40be-9673-432ebfe0cd1d', 'staging partner identity');
console.log('Staging API permissions and pilot link verified');
