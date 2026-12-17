import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const base = 'http://localhost:3111';
for (const path of [
  '/dashboard',
  '/api/dashboard/overview',
  '/api/dashboard/partners',
  '/api/portal',
]) {
  const r = await fetch(base + path, {
    redirect: 'manual',
    headers: { cookie: 'pt_dashboard_token=partner' },
  });
  console.log(path, r.status);
  assert.ok([307, 401, 403].includes(r.status));
}
const denied = await fetch(base + '/api/dashboard/partners', {
  method: 'POST',
  headers: {
    cookie: 'pt_dashboard_token=staff',
    origin: 'https://other.invalid',
    'content-type': 'application/json',
  },
  body: '{}',
});
assert.equal(denied.status, 403);
for (const path of ['/', '/about', '/events', '/partners', '/tailored-events', '/dashboard/login']) {
  const page = await fetch(base + path);
  assert.equal(page.status, 200, path);
  assert.match(await page.text(), /Padel Tripper/i);
}
for (const path of ['records', 'booking-action', 'auth/login', 'auth/logout']) {
  const post = (origin, token) => fetch(base + '/api/dashboard/' + path, {
    method: 'POST', headers: { origin, cookie: 'pt_dashboard_token=' + token,
      'content-type': 'application/json' }, body: '{}',
  });
  assert.equal((await post('https://other.invalid', 'staff')).status, 403, path);
  if (!path.startsWith('auth/')) {
    assert.equal((await post(base, 'partner')).status, 401, path);
    assert.equal((await post(base, 'staff')).status, 400, path);
  }
}
const overview = await fetch(base + '/api/dashboard/overview', {
  headers: { cookie: 'pt_dashboard_token=staff' },
});
assert.equal(overview.status, 200);
assert.match(overview.headers.get('cache-control'), /no-store/);
for (const [token,status] of [['staff',401],['partner',200],['other',403],['invalid',401]]) {
  const result = await fetch(base + '/api/portal?code=OTHER', {
    headers:{cookie:'pt_partner_token=' + token},
  });
  assert.equal(result.status,status,token);
  if (status===200) assert.equal((await result.json()).code,'PADELRELAY');
}
const postJson = (path, body) => fetch(base + '/api/' + path,{
  method:'POST', headers:{origin:base,'content-type':'application/json',cookie:'pt_dashboard_token=staff'},
  body:JSON.stringify(body),
});
for (const action of ['hotel_request_sent','coach_notified','payment_reminder_sent']) {
  assert.equal((await postJson('dashboard/booking-action',{quotation_id:1,action})).status,200);
}
assert.equal((await postJson('dashboard/booking-action',{quotation_id:999,action:'mark_paid'})).status,500);
if (process.env.RESEND_API_KEY === 'PT_STAGING_NO_MAIL') {
  const person = {full_name:'Test',email:'buyer@example.org',phone:'+447700900123',accepted_privacy_terms:true};
  assert.equal((await postJson('partner-enquiry',{...person,role:'Coach'})).status,200);
  assert.equal((await postJson('tailored-event-request',{...person,event_type:'Group',
    group_size:'8',confirmed_group_authority:true})).status,200);
}
for (const payload of [
  {action:'terms',kind:'percent',rate:'101',user_id:''},
  {action:'terms',kind:'percent',rate:'10',user_id:'admin'},
  {action:'booking',id:1,test:false,base:'10000'},
  {action:'payment',amount:'0',reference:'test'},
]) assert.equal((await postJson('dashboard/partners',{code:'PADELRELAY',...payload})).status,400);
assert.equal((await postJson('dashboard/auth/login',{email:'partner@example.org',password:'mock'})).status,401);
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
  p.setDefaultTimeout(8000);
  p.on('response', (r) => {
    if (r.url().includes('/api/')) console.log(r.status(), r.url());
  });
  await p.route('**/*', (r) =>
    r.request().url().startsWith(base) ? r.continue() : r.abort(),
  );
  await p.goto(base + '/portal');
  await p.getByRole('button',{name:'Reject optional'}).click();
  await p.locator('[name=email]').fill('partner@example.org');
  await p.locator('[name=password]').fill('mock');
  await p
    .locator('button[type=submit],form button')
    .first()
    .click({ force: true });
  await p.getByText('Outstanding').waitFor();
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 375);
  const link = await p.locator('[aria-label="Referral link"]').inputValue();
  await p.goto(link);
  await p.reload();
  await p.waitForFunction(() => document.querySelector('[placeholder="Optional referral code"]')?.value === 'PADELRELAY');
  await p.goto(base + '/events');
  await p.waitForFunction(() => document.querySelector('[placeholder="Optional referral code"]')?.value === 'PADELRELAY');
  await p.addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
    get() { throw new DOMException('Unavailable','SecurityError'); },
  }));
  await p.goto(link.replace('PADELRELAY','padelrelay'));
  await p.waitForFunction(
    () =>
      document.querySelector('[placeholder="Optional referral code"]')
        ?.value === 'PADELRELAY',
  );
  const form = p.locator('form').filter({ has: p.locator('#roomRequirements') }).first();
  let submitted;
  await p.route('**/api/booking', route => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true, quotation_id: 42 } });
  });
  await form.locator('select').first().selectOption({ index: 1 });
  await form.getByPlaceholder('Your full name').fill('Test Buyer');
  await form.getByPlaceholder('email@example.com').fill('buyer@example.org');
  await form.locator('input[type=tel]').fill('7700900123');
  await form.locator('#roomRequirements').selectOption('Shared room');
  for (const box of await form.locator('input[type=checkbox]').all()) {
    await box.check({ force: true });
  }
  await form.evaluate(el => el.requestSubmit());
  await p.waitForURL('**/booking-submitted?**');
  assert.equal(submitted.referral_code, 'PADELRELAY');
  assert.equal(submitted.accepted_privacy_terms, true);
  assert.ok(p.url().includes('qid=42'));
  console.log('Mobile referral booking passed');
  await p
    .context()
    .addCookies([{ url: base, name: 'pt_dashboard_token', value: 'staff' }]);
  await p.goto(base + '/dashboard/partners');
  await p.getByText('Save terms').waitFor();
  await p.getByText(/awaiting holiday completion/i).waitFor();
  assert.equal(await p.locator('[name=base]').count(),0);
  assert.equal(await p.locator('[name=amount]').getAttribute('max'),'100');
  await p.locator('[name=rate]').fill('12.5');
  const sent = p.waitForRequest(r => r.url().endsWith('/api/dashboard/partners') && r.method()==='POST');
  await p.getByRole('button',{name:'Save terms'}).click();
  assert.equal((await sent).postDataJSON().rate,'12.5');
  await p.getByText('Saved.',{exact:true}).waitFor();
  await p.locator('[name=amount]').fill('49');
  await p.locator('[name=reference]').fill('TEST-49');
  p.once('dialog', dialog => dialog.accept());
  const recorded = p.waitForRequest(r => r.url().endsWith('/api/dashboard/partners') && r.method()==='POST');
  await p.getByRole('button',{name:'Record payment'}).click();
  assert.equal((await recorded).postDataJSON().action,'payment');
  await p.getByText('Saved.',{exact:true}).waitFor();
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 375);
} finally {
  await browser.close();
}
