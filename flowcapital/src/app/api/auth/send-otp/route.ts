import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import nodemailer from 'nodemailer';

// Memory store for OTPs in serverless execution
const globalOtpStore = (global as any).otpStore || new Map<string, { otp: string; expires: number }>();
(global as any).otpStore = globalOtpStore;

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }

    // Verify if user already exists in Supabase User table
    const { data: existing } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: 'An account is already registered with this email address' }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

    globalOtpStore.set(email.toLowerCase(), { otp, expires });

    let emailSent = false;

    // Optional Nodemailer dispatch if SMTP credentials are configured
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });

        await transporter.sendMail({
          from: `"FlowCapital Protocol" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: 'Verify Your FlowCapital Account Registration',
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
              <h2 style="color: #0284c7; text-align: center;">FlowCapital</h2>
              <p>Your 6-digit verification code is:</p>
              <div style="text-align: center; margin: 20px 0; font-size: 32px; font-weight: bold; letter-spacing: 4px;">${otp}</div>
              <p style="font-size: 12px; color: #64748b; text-align: center;">Valid for 10 minutes.</p>
            </div>
          `
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn('[Mail] SMTP dispatch warning:', mailErr);
      }
    } else {
      console.log(`[Dev Mode] SMTP not configured. OTP for ${email}: ${otp}`);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'OTP verification code dispatched successfully',
      debugOtp: !emailSent ? otp : undefined
    }, { status: 200 });
  } catch (error: any) {
    console.error('Send OTP route error:', error);
    return NextResponse.json({ error: error.message || 'Server error dispatching OTP code' }, { status: 500 });
  }
}
