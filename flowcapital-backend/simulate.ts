import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });
import { supabase } from './src/utils/supabase';
import crypto from 'crypto';

async function run() {
  const email = 'test_valid_admin_' + Date.now() + '@acme.com';
  const token = crypto.randomBytes(32).toString('hex');
  const expiration = Date.now() + 24 * 60 * 60 * 1000;
  const invoiceNote = `ADMIN_INVITE:${expiration}:${token}`;

  console.log('Inserting invite for', email);
  await supabase.from('CorporateInvite').insert({
    email,
    invitedBy: 'test-inviter-id',
    invoiceNote,
    accepted: false
  });

  console.log('Fetching endpoint...');
  const res = await fetch('http://127.0.0.1:5000/api/auth/admin-signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, email, name: 'Test User', password: 'password123' })
  });

  const data = await res.json();
  console.log('Response status:', res.status);
  console.log('Response body:', data);
}

run().catch(console.error);
