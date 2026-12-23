import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const OTP_COOKIE_NAME = 'fc_otp_token';

// Memory store fallback for local / non-cookie API clients
const globalOtpStore: Map<string, { otp: string; expires: number }> =
  (globalThis as any).otpStore || new Map<string, { otp: string; expires: number }>();
(globalThis as any).otpStore = globalOtpStore;

function signOtpToken(email: string, otp: string, expires: number): string {
  const sig = createHmac('sha256', JWT_SECRET)
    .update(`${email}:${otp}:${expires}`)
    .digest('hex');
  return `${expires}.${sig}`;
}

function getDbErrorMessage(err: any): string {
  const details = `${err?.message || ''} ${err?.details || ''}`;
  if (details.includes('ENOTFOUND') || details.includes('fetch failed')) {
    return 'Database service is unreachable. Verify SUPABASE_URL and ensure your Supabase project is active (not paused or deleted).';
  }
  return 'Failed to query user database. Please verify Supabase configuration.';
}

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured) {
      return NextResponse.json(
        { error: 'Database is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in your environment variables.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 });
    }

    // Verify if user already exists in Supabase User table
    const { data: existing, error: existingError } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingError) {
      console.error('Send OTP Supabase lookup error:', existingError);
      return NextResponse.json({ error: getDbErrorMessage(existingError) }, { status: 503 });
    }

    if (existing) {
      return NextResponse.json({ error: 'An account is already registered with this email address' }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    globalOtpStore.set(email, { otp, expires });
    const otpToken = signOtpToken(email, otp, expires);

    let emailSent = false;
    const mailUser = process.env.EMAIL_USER || process.env.SMTP_USER;
    const mailPass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
    const smtpSecure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : smtpPort === 465;

    if (mailUser && mailPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: {
            user: mailUser,
            pass: mailPass
          }
        });

        await transporter.sendMail({
          from: `"FlowCapital Protocol" <${mailUser}>`,
          to: email,
          subject: 'Verify Your FlowCapital Account Registration',
          html: `
            <div style="font-family: sans-serif; max-w: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
              <h2 style="color: #0284c7; text-align: center;">FlowCapital Protocol</h2>
              <p style="color: #334155; font-size: 14px;">Thank you for starting your registration with FlowCapital.</p>
              <p style="color: #334155; font-size: 14px;">Your 6-digit authorization verification code is:</p>
              <div style="text-align: center; margin: 25px 0; padding: 15px; background: #f8fafc; border-radius: 12px; font-size: 34px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${otp}</div>
              <p style="font-size: 12px; color: #64748b; text-align: center;">Valid for 10 minutes. Do not share this code with anyone.</p>
            </div>
          `
        });
        emailSent = true;
        console.log(`[Mail] Verification email dispatched to ${email}`);
      } catch (mailErr) {
        console.warn('[Mail] SMTP dispatch failed:', mailErr);
      }
    }

    if (!emailSent) {
      if (process.env.NODE_ENV === 'production') {
        globalOtpStore.delete(email);
        return NextResponse.json(
          { error: 'Failed to dispatch verification email. Please verify SMTP credentials (EMAIL_USER / EMAIL_PASS).' },
          { status: 502 }
        );
      }

      const devRes = NextResponse.json({
        success: true,
        message: 'OTP generated (SMTP unavailable in development; auto-filled for local testing)',
        debugOtp: otp
      }, { status: 200 });
      devRes.cookies.set(OTP_COOKIE_NAME, otpToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        path: '/',
        maxAge: 600,
      });
      return devRes;
    }

    const res = NextResponse.json({
      success: true,
      message: 'OTP verification code dispatched successfully'
    }, { status: 200 });
    res.cookies.set(OTP_COOKIE_NAME, otpToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 600,
    });
    return res;
  } catch (error: any) {
    console.error('Send OTP route error:', error);
    return NextResponse.json({ error: error.message || 'Server error dispatching OTP code' }, { status: 500 });
  }
}
