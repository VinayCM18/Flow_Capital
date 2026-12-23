import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { supabase } from '../utils/supabase';
import { z } from 'zod';
import { sendMail } from '../utils/mail';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const otpStore = new Map<string, { otp: string; expires: number }>();

const getDbErrorMessage = (err: any): string => {
  const details = `${err?.message || ''} ${err?.details || ''}`;
  if (details.includes('ENOTFOUND') || details.includes('fetch failed')) {
    return 'Database service is unreachable. Verify SUPABASE_URL and ensure your Supabase project is active (not paused or deleted).';
  }
  return 'Database query failed. Please verify Supabase configuration.';
};

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8),
  role: z.enum(['SME', 'INVESTOR', 'ENTERPRISE']).default('SME'),
  name: z.string().optional(),
  companyName: z.string().optional(),
  otp: z.string().trim().length(6),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string()
});

export const signup = async (req: Request, res: Response) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map(i => i.message).join(', ') });
    }
    const { email, password, role, name, companyName, otp } = parsed.data;

    // 1. Verify OTP
    const stored = otpStore.get(email.toLowerCase());
    if (!stored) {
      return res.status(400).json({ error: 'No OTP code was sent to this email. Please request a code first.' });
    }
    if (stored.otp !== otp) {
      return res.status(400).json({ error: 'Invalid verification OTP code. Please check and try again.' });
    }
    if (Date.now() > stored.expires) {
      otpStore.delete(email.toLowerCase());
      return res.status(400).json({ error: 'Verification code has expired. Please request a new OTP.' });
    }

    // Clear OTP on successful validation
    otpStore.delete(email.toLowerCase());

    const { data: existing, error: existingError } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingError) {
      console.error('Signup existing user check error:', existingError);
      return res.status(503).json({ error: getDbErrorMessage(existingError) });
    }

    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = crypto.randomUUID();

    const { data: user, error: userError } = await supabase
      .from('User')
      .insert({
        id: newId,
        email,
        password: hashedPassword,
        role,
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
      const isConnectivityError = `${userError.message || ''} ${userError.details || ''}`.match(/ENOTFOUND|fetch failed/);
      return res.status(isConnectivityError ? 503 : 500).json({
        error: isConnectivityError ? getDbErrorMessage(userError) : 'Failed to create account'
      });
    }

    // Create wallet for new user
    const { error: walletError } = await supabase.from('Wallet').insert({
      id: crypto.randomUUID(),
      userId: newId,
      balance: role === 'INVESTOR' ? 100000.0 : 0.0,
    });
    if (walletError) {
      console.error('Signup wallet insert error:', walletError);
    }

    // Send Welcoming Success Email
    const welcomeHtml = `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #0d9488; font-size: 24px; margin: 0; font-weight: 800; tracking-tight: -0.5px; text-decoration: none;">FlowCapital</h2>
          <span style="font-size: 11px; text-transform: uppercase; color: #64748b; tracking-wider: 1px; font-weight: 600;">Account Verification Successful</span>
        </div>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">Hello <strong>${name || 'Partner'}</strong>,</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">Welcome to the <strong>FlowCapital Autonomous Liquidity Protocol</strong>. Your email verification is complete, and your account has been successfully registered!</p>
        
        <div style="margin: 20px 0; padding: 15px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
          <p style="color: #0f172a; font-weight: bold; margin: 0 0 8px 0; font-size: 14px;">Registered Profile Details:</p>
          <table style="width: 100%; font-size: 13px; color: #475569;">
            <tr>
              <td style="padding: 4px 0; font-weight: 500;">Email:</td>
              <td style="padding: 4px 0; color: #0f172a; text-align: right;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-weight: 500;">Role:</td>
              <td style="padding: 4px 0; color: #0d9488; font-weight: 600; text-align: right;">${role === 'INVESTOR' ? 'Investor Profile' : role === 'ENTERPRISE' ? 'Corporate Buyer' : 'SME Business'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; font-weight: 500;">Security Status:</td>
              <td style="padding: 4px 0; color: #16a34a; font-weight: 600; text-align: right;">✓ Verified Account</td>
            </tr>
          </table>
        </div>

        <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 20px 0;">
          ${role === 'INVESTOR' 
            ? 'You can now access your investor dashboard, deposit stablecoins or fiat into liquidity pools, verify transaction ledger records on the public transparency explorer, and begin earning stable, optimized credit yields.'
            : role === 'ENTERPRISE'
            ? 'You can now view your supplier list, approve pending trade receivables, verify billing parameters, and utilize supply chain financing workflows.'
            : 'You can now upload trade invoices, obtain dynamic credit risk ratings using our machine learning models, tokenize your receivables, and receive instant pool liquidity.'
          }
        </p>

        <div style="text-align: center; margin-top: 30px;">
          <a href="http://localhost:3000/auth/login" style="display: inline-block; padding: 12px 24px; background: #0d9488; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; box-shadow: 0 4px 10px rgba(13,148,136,0.25);">
            Access Your Dashboard
          </a>
        </div>

        <p style="color: #64748b; font-size: 11px; line-height: 1.5; margin: 30px 0 0 0; text-align: center;">
          This is an automated notification from the FlowCapital Protocol. Please do not reply directly to this email.
        </p>
      </div>
    `;

    // Dispatch welcome mail in the background
    sendMail(email, "Welcome to FlowCapital - Account Successfully Verified!", welcomeHtml).catch(err => {
      console.error("[Mail] Welcome dispatch failed:", err);
    });

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues.map(i => i.message).join(', ') });
    }
    const { email, password } = parsed.data;

    const { data: user, error } = await supabase
      .from('User')
      .select('id, email, password, role, name, companyName, kycStatus')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Login database error:', error);
      return res.status(503).json({ error: getDbErrorMessage(error) });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name, companyName: user.companyName }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWallet = async (req: any, res: Response) => {
  try {
    const { data: wallet } = await supabase
      .from('Wallet')
      .select('*')
      .eq('userId', req.user.userId)
      .single();
    res.status(200).json(wallet || { balance: 0 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
};

export const adminSignup = async (req: Request, res: Response) => {
  try {
    console.log('[DEBUG] Received adminSignup request for:', req.body?.email);
    const { token, name, passkey } = req.body;
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    
    // Verify token using CorporateInvite workaround
    const { data: invites, error } = await supabase
      .from('CorporateInvite')
      .select('*')
      .like('invoiceNote', `ADMIN_INVITE:%:${token}%`);

    if (error) {
      console.error('adminSignup invite lookup error:', error);
      return res.status(503).json({ error: getDbErrorMessage(error) });
    }

    if (!invites || invites.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired invite' });
    }

    const invite = invites[0];
    const parts = invite.invoiceNote.split(':');
    const expirationTime = parseInt(parts[1], 10);
    const storedPasskey = parts[3]; // Retrieve unique passkey

    if (invite.accepted || Date.now() > expirationTime || invite.email.toLowerCase() !== email) {
      return res.status(400).json({ error: 'Invalid or expired invite' });
    }

    // Security check: Verify the unique Admin Security Passkey
    if (!storedPasskey || passkey !== storedPasskey) {
      return res.status(400).json({ error: 'Invalid Admin Security Passkey for this invitation' });
    }

    // Check if user exists
    const { data: existing, error: existingError } = await supabase.from('User').select('id').eq('email', email).maybeSingle();
    if (existingError) {
      return res.status(503).json({ error: getDbErrorMessage(existingError) });
    }
    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newId = crypto.randomUUID();

    const { data: user, error: userError } = await supabase
      .from('User')
      .insert({
        id: newId,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        name: name || null,
        kycStatus: true,
        fraudScore: 0,
        emailNotifications: true,
        riskNotifications: true,
        twoFactorEnabled: false,
      })
      .select('id, email, role, name')
      .single();

    if (userError) {
      return res.status(500).json({ error: 'Failed to create admin account' });
    }

    // Mark invite as used
    await supabase.from('CorporateInvite').update({ accepted: true }).eq('id', invite.id);

    const jwtToken = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token: jwtToken, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }

    // Verify if user already exists in User table
    const { data: existing, error: existingError } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingError) {
      console.error('Send OTP Supabase lookup error:', existingError);
      return res.status(503).json({ error: getDbErrorMessage(existingError) });
    }

    if (existing) {
      return res.status(400).json({ error: 'An account is already registered with this email address' });
    }

    // Generate a 6-digit random code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes from now

    // Store in our temporary map
    otpStore.set(email, { otp, expires });

    // Send the email containing the OTP code
    const emailHtml = `
      <div style="font-family: sans-serif; max-w: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #0284c7; font-size: 24px; margin: 0; font-weight: 800; tracking-tight: -0.5px; text-decoration: none;">FlowCapital</h2>
          <span style="font-size: 11px; text-transform: uppercase; color: #64748b; tracking-wider: 1px; font-weight: 600;">Verification Portal</span>
        </div>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">Hello,</p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">You are initiating a new account registration on the <strong>FlowCapital Autonomous Liquidity Protocol</strong>. Please authorize your email using the following 6-digit One-Time Password (OTP):</p>
        <div style="margin: 24px 0; padding: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; text-align: center;">
          <strong style="font-size: 36px; color: #0f172a; font-family: monospace; letter-spacing: 5px;">${otp}</strong>
        </div>
        <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 24px 0 0 0; text-align: center;">This OTP code is valid for 10 minutes and should not be shared with anyone.</p>
      </div>
    `;

    const emailSent = await sendMail(email, "Verify Your FlowCapital Account Registration", emailHtml);
    if (!emailSent) {
      if (process.env.NODE_ENV === 'production') {
        otpStore.delete(email);
        return res.status(502).json({ error: 'Failed to dispatch verification email. Please verify SMTP credentials.' });
      }
      return res.status(200).json({
        success: true,
        message: 'OTP generated (SMTP unavailable in development; returned for local testing)',
        debugOtp: otp
      });
    }

    res.status(200).json({ success: true, message: 'OTP verification code dispatched successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Server error dispatching OTP code' });
  }
};
