fetch('http://127.0.0.1:5000/api/auth/admin-signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token: 'test', email: 'test@test.com', name: 'test', password: 'test' })
}).then(res => res.json()).then(console.log).catch(console.error);
