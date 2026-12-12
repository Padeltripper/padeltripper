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
  await p.waitForFunction(
    () =>
      document.querySelector('[placeholder="Optional referral code"]')
        ?.value === 'PADELRELAY',
  );
  console.log('Referral prefilled');
  await p
    .context()
    .addCookies([{ url: base, name: 'pt_dashboard_token', value: 'staff' }]);
  await p.goto(base + '/dashboard/partners');
  await p.getByText('Save terms').waitFor();
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 375);
} finally {
  await browser.close();
}
