import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const ALLOWED_ROLES = new Set(['SME', 'INVESTOR', 'ENTERPRISE']);
const globalOtpStore: Map<string, { otp: string; expires: number }> =
  (globalThis as any).otpStore || new Map<string, { otp: string; expires: number }>();
(globalThis as any).otpStore = globalOtpStore;

function getDbErrorInfo(err: any): { message: string; status: number } {
  const details = `${err?.message || ''} ${err?.details || ''}`;
  if (details.includes('ENOTFOUND') || details.includes('fetch failed')) {
    return {
      message: 'Database service is unreachable. Verify SUPABASE_URL and ensure your Supabase project is active (not paused or deleted).',
      status: 503
    };
  }
  return { message: 'Failed to create account in database', status: 500 };
}

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured) {
      return NextResponse.json(
        { error: 'Database is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.local.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const requestedRole = typeof body?.role === 'string' ? body.role.trim().toUpperCase() : 'SME';
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const companyName = typeof body?.companyName === 'string' ? body.companyName.trim() : '';
    const otp = typeof body?.otp === 'string' ? body.otp.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      return NextResponse.json(
        { error: 'A valid email and a password of at least 8 characters are required' },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.has(requestedRole)) {
      return NextResponse.json({ error: 'Invalid account role selected' }, { status: 400 });
    }

    if (!otp || otp.length !== 6) {
      return NextResponse.json({ error: 'A valid 6-digit verification OTP code is required' }, { status: 400 });
    }

    // Verify OTP from store
    const stored = globalOtpStore.get(email);
    if (!stored) {
      return NextResponse.json({ error: 'Verification code expired or not found. Please request a new OTP.' }, { status: 400 });
    }
    if (Date.now() > stored.expires) {
      globalOtpStore.delete(email);
      return NextResponse.json({ error: 'Verification code has expired. Please request a new OTP.' }, { status: 400 });
    }
    if (stored.otp !== otp) {
      return NextResponse.json({ error: 'Invalid verification OTP code' }, { status: 400 });
    }
    globalOtpStore.delete(email);

    // Check if existing user
    const { data: existing, error: existingError } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingError) {
      console.error('Signup existing user check error:', existingError);
      const info = getDbErrorInfo(existingError);
      return NextResponse.json({ error: info.message }, { status: info.status });
    }

    if (existing) {
      return NextResponse.json({ error: 'An account is already registered with this email address' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = randomUUID();

    const { data: user, error: userError } = await supabase
      .from('User')
      .insert({
        id: newId,
        email,
        password: hashedPassword,
        role: requestedRole,
        name: name || null,
        companyName: companyName || null,
        kycStatus: false,
        fraudScore: 0,
        emailNotifications: true,
        riskNotifications: true,
        twoFactorEnabled: false,
      })
      .select('id, email, role, name, companyName')
      .single();

    if (userError) {
      console.error('Signup insert error:', userError);
      const info = getDbErrorInfo(userError);
      return NextResponse.json({ error: info.message }, { status: info.status });
    }

    // Create wallet for user
    const { error: walletError } = await supabase.from('Wallet').insert({
      id: randomUUID(),
      userId: newId,
      balance: requestedRole === 'INVESTOR' ? 100000.0 : 0.0,
    });
    if (walletError) {
      console.error('Signup wallet insert error:', walletError);
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return NextResponse.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name }
    }, { status: 201 });
  } catch (error: any) {
    console.error('Signup route error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
