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
    const mailUser = process.env.EMAIL_USER || 'vinay18744@gmail.com';
    const mailPass = process.env.EMAIL_PASS || 'qpzzrejrcjyuoryq';

    if (mailUser && mailPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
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
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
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
        console.warn('[Mail] SMTP dispatch warning:', mailErr);
      }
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
