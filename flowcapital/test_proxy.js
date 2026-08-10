async function run() {
  console.log("Testing Next.js Proxy...");
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('http://127.0.0.1:3000/api/auth/admin-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'test', email: 'test', name: 'test', password: 'test' }),
      signal: controller.signal
    });
    clearTimeout(timeout);
    console.log("Response status:", res.status);
    const text = await res.text();
    console.log("Response text:", text);
  } catch (err) {
    console.error("Fetch failed:", err.message);
  }
}
run();
