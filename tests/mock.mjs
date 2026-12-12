import http from 'node:http';
http
  .createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const id =
      req.headers.authorization === 'Bearer staff' ? 'admin' : 'partner';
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
      JSON.parse(body).account === 'partner'
    )
      result = {
        name: 'Padel Relay',
        code: 'PADELRELAY',
        rate: 10,
        kind: 'percent',
        payments: [],
        earned: 100,
        paid: 0,
        balance: 100,
        referrals: 4,
        confirmed: 2,
      };
    else if (req.url.includes('pt_partners'))
      result = [
        {
          name: 'Padel Relay',
          code: 'PADELRELAY',
          user_id: 'partner',
          rate: 10,
          kind: 'percent',
        },
      ];
    else result = [];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
  })
  .listen(4141, '127.0.0.1');
