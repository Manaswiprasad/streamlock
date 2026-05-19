async function sendRequest(url, data) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const resData = await r.json();
  if (!r.ok) throw resData;
  return resData;
}

async function run() {
  try {
    const r = await sendRequest('http://localhost:5000/auth/register', { email: 'test1234@t.com', password: '123' });
    console.log('Register:', r);
  } catch (e) {
    console.log('Register Error:', e);
  }

  try {
    const l = await sendRequest('http://localhost:5000/auth/login', { email: 'test1234@t.com', password: '123' });
    console.log('Login:', l);

    try {
        const s = await sendRequest('http://localhost:5000/auth/setup-2fa', { userId: l.userId });
        console.log('Setup 2FA:', !!s.qrCodeUrl, s);
    } catch(e) {
        console.log('Setup Error:', e);
    }
  } catch (e) {
    console.log('Login Error:', e);
  }
}
run();
