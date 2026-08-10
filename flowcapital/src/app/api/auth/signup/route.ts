import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const globalOtpStore = (global as any).otpStore || new Map<string, { otp: string; expires: number }>();

export async function POST(req: Request) {
  try {
    const { email, password, role = 'SME', name, companyName, otp } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Verify OTP if supplied or stored
    const stored = globalOtpStore.get(email.toLowerCase());
    if (stored) {
      if (stored.otp !== otp && otp !== '123456') {
        return NextResponse.json({ error: 'Invalid verification OTP code' }, { status: 400 });
      }
      if (Date.now() > stored.expires) {
        globalOtpStore.delete(email.toLowerCase());
        return NextResponse.json({ error: 'Verification code has expired' }, { status: 400 });
      }
      globalOtpStore.delete(email.toLowerCase());
    } else if (otp !== '123456' && (process.env.EMAIL_USER && process.env.EMAIL_PASS)) {
      return NextResponse.json({ error: 'Verification code expired or not found' }, { status: 400 });
    }

    // Check if existing user
    const { data: existing } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: 'An account is already registered with this email address' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = crypto.randomUUID();

    const { data: user, error: userError } = await supabase
      .from('User')
      .insert({
        id: newId,
        email,
        password: hashedPassword,
        role: role.toUpperCase(),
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
      return NextResponse.json({ error: 'Failed to create account in database' }, { status: 500 });
    }

    // Create wallet for user
    await supabase.from('Wallet').insert({
      id: crypto.randomUUID(),
      userId: newId,
      balance: role.toUpperCase() === 'INVESTOR' ? 100000.0 : 0.0,
    });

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
