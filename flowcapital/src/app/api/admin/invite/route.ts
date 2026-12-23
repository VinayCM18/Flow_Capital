import { NextResponse } from 'next/server';
import { randomBytes, randomUUID } from 'crypto';
import nodemailer from 'nodemailer';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Only admins can create invites' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const body = await req.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    const { data: existingUser } = await supabase.from('User').select('id').eq('email', email).maybeSingle();
    if (existingUser) return NextResponse.json({ error: 'User already exists' }, { status: 400 });

    const token = randomBytes(32).toString('hex');
    const passkey = randomBytes(3).toString('hex').toUpperCase();
    const expiration = Date.now() + 24 * 60 * 60 * 1000;
    const invoiceNote = `ADMIN_INVITE:${expiration}:${token}:${passkey}`;

    const { error: inviteError } = await supabase.from('CorporateInvite').insert({
      id: randomUUID(),
      email,
      invitedBy: user.userId,
      invoiceNote,
      accepted: false,
    });
    if (inviteError) {
      console.error('Create admin invite error:', inviteError);
      return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 });
    }

    const origin = new URL(req.url).origin;
    const inviteLink = `${origin}/auth/admin-invite?token=${token}`;

    const mailUser = process.env.EMAIL_USER || process.env.SMTP_USER;
    const mailPass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
    if (mailUser && mailPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '465', 10),
          secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : true,
          auth: { user: mailUser, pass: mailPass },
        });
        await transporter.sendMail({
          from: `"FlowCapital Admin" <${mailUser}>`,
          to: email,
          subject: "You've been invited to FlowCapital Command Center",
          html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eee;border-radius:10px;"><h2 style="color:#e11d48;">FlowCapital Administration</h2><p>You have been invited to join as a <strong>System Administrator</strong>.</p><p>Unique Passkey: <strong style="font-family:monospace;">${passkey}</strong></p><p><a href="${inviteLink}">Accept Invitation</a></p></div>`,
        });
      } catch (mailErr) {
        console.warn('[Admin Invite] Email dispatch failed:', mailErr);
      }
    }

    return NextResponse.json({ message: 'Invite created successfully', inviteLink, passkey }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/invite error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
