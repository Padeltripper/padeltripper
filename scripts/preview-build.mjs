// The existing Pages command can invoke Next via Vercel. Guard the Next build
// on this branch even if the outer Pages command has not yet been updated.
if (process.env.CF_PAGES_BRANCH === 'dev/partner-portal') {
  await import('./check-preview.mjs');
}
