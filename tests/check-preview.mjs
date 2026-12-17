import assert from 'node:assert/strict';
const url = 'https://uhdeqzcqrkcxlvvqfdye.supabase.co';
const fake = role => 'mock.'+Buffer.from(JSON.stringify({role,ref:'uhdeqzcqrkcxlvvqfdye',exp:4102444800})).toString('base64url')+'.mock';
const settings = {
 NEXT_PUBLIC_SUPABASE_URL:url,
 NEXT_PUBLIC_SUPABASE_ANON_KEY:fake('anon'),
 SUPABASE_SERVICE_ROLE_KEY:fake('service_role'),
 RESEND_API_KEY:'PT_STAGING_NO_MAIL',
 PT_ADMIN_USER_IDS:'c81cb56a-1c8e-4cd9-8810-6b5288da3c8d',
};
Object.assign(process.env, settings);
let exposed = false;
globalThis.fetch = async (target, options) => {
  const endpoint = new URL(target);
  assert.equal(endpoint.origin, url);
  assert.equal(options.redirect, 'error');
  if (endpoint.pathname.endsWith('/pt_booking_fees') && options.headers.apikey === settings.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    return Response.json([], {status: exposed ? 200 : 403});
  if (endpoint.pathname.endsWith('/pt_partners'))
    return Response.json([{user_id:'2db803b0-663d-40be-9673-432ebfe0cd1d'}]);
  return Response.json([]);
};
await import('../scripts/check-preview.mjs?ok');
for (const key of Object.keys(settings)) {
 process.env[key]='wrong';
 await assert.rejects(import('../scripts/check-preview.mjs?'+key),/Preview stopped/);
 process.env[key]=settings[key];
}
exposed = true;
await assert.rejects(import('../scripts/check-preview.mjs?exposed'),/anonymous commission isolation/);
process.env.CF_PAGES_BRANCH='dev/partner-portal';
await assert.rejects(import('../scripts/preview-build.mjs'),/anonymous commission isolation/);
const {mailKey} = await import('../src/lib/staging.ts');
assert.equal(mailKey(url+'/', 'mock'),'PT_STAGING_NO_MAIL');
console.log('Preview mismatches blocked and staging mail disabled');
