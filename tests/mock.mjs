import http from 'node:http';
http
  .createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const id =
      ({ 'Bearer staff':'admin', 'Bearer partner':'partner', 'Bearer other':'other' })[req.headers.authorization];
    let result;
    if (req.url.startsWith('/auth/v1/user')) result = { id };
    else if (req.url.startsWith('/auth/v1/token'))
      result = {
        access_token: 'partner',
        refresh_token: 'mock',
        expires_in: 3600,
        token_type: 'bearer',
        user: { id: 'partner' },
      };
    else if (
      req.url.includes('pt_report') &&
      ['partner','11111111-1111-4111-8111-111111111111'].includes(JSON.parse(body).account)
    )
      result = {
        name: 'Padel Relay',
        code: 'PADELRELAY',
        rate: 10,
        kind: 'percent',
        payments: [],
        upcoming: 149,
        earned: 100,
        paid: 0,
        balance: 100,
        referrals: 4,
        confirmed: 2,
      };
    else if (req.url.includes('pt_report')) result = null;
    else if (req.url.includes('/quotations') && req.method === 'PATCH') {
      const filters = new URL(req.url, 'http://localhost').searchParams.getAll('status');
      if (!['not.ilike.paid','not.ilike.confirmed','not.ilike.*cancel*'].every(f => filters.includes(f))) {
        res.writeHead(400); res.end('{}'); return;
      }
      result = [];
    } else if (req.url.includes('/booking_workflows') && body.includes('"quotation_id":999')) {
      res.writeHead(409); res.end('{}'); return;
    } else if (req.url.includes('/tailored_event_requests') && req.method === 'POST') result = {id: 42};
    else if (req.url.includes('pt_commission_payments')) {
      const row = JSON.parse(body);
      if (row.recorded_by !== 'admin' || row.code !== 'PADELRELAY' || row.amount !== '49' || row.reference !== 'TEST-49') {
        res.writeHead(400); res.end('{}'); return;
      }
      result = [];
    }
    else if (req.url.includes('pt_partners') && req.method==='PATCH') result = {code:'PADELRELAY'};
    else if (req.url.includes('pt_partners'))
      result = [
        {
          name: 'Padel Relay',
          code: 'PADELRELAY',
          user_id: '11111111-1111-4111-8111-111111111111',
          rate: 10,
          kind: 'percent',
        },
      ];
    else result = [];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
  })
  .listen(4141, '127.0.0.1');
