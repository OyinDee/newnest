const base = 'http://localhost:3000';

async function call(label, method, path, { body, token, raw } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(base + path, {
    method,
    headers,
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let parsed = text;
  try { parsed = JSON.parse(text); } catch {}
  const preview = typeof parsed === 'string' ? parsed.slice(0, 120) : JSON.stringify(parsed).slice(0, 300);
  console.log(`${label}: ${res.status} ${preview}`);
  return { status: res.status, parsed };
}

for (let i = 0; i < 30; i++) {
  try {
    const res = await fetch(`${base}/api/health`);
    if (res.ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const email = `verify-${Date.now()}@example.com`;

const health = await call('health', 'GET', '/api/health');
const register = await call('register', 'POST', '/api/auth/register', {
  body: { email, password: 'Password123!', name: 'Verify User' },
});
const token = register.parsed.accessToken;
await call('login', 'POST', '/api/auth/login', {
  body: { email, password: 'Password123!' },
});
await call('me (auth)', 'GET', '/api/auth/me', { token });
await call('create user (auth)', 'POST', '/api/users', {
  token,
  body: { email: `second-${Date.now()}@example.com`, password: 'Password123!', name: 'Second User' },
});
await call('list users (auth)', 'GET', '/api/users', { token });
await call('bad body', 'POST', '/api/auth/register', {
  raw: '{bad json',
});
await call('invalid dto', 'POST', '/api/auth/register', {
  body: { email: 'not-an-email', password: 'short' },
});
await call('unauthorized users', 'GET', '/api/users');
await call('unknown route', 'GET', '/api/nope');
await call('swagger docs', 'GET', '/docs');

const ok = health.status === 200 && register.status === 201 && !!token;
console.log(ok ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(ok ? 0 : 1);
