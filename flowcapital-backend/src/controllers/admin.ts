import { Request, Response } from 'express';
import { supabase } from '../utils/supabase';
import crypto from 'crypto';
import { sendMail } from '../utils/mail';

export const createInvite = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const inviterId = (req as any).user.userId;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Verify the inviter is an ADMIN
    const { data: inviter } = await supabase
      .from('User')
      .select('role')
      .eq('id', inviterId)
      .single();

    if (!inviter || inviter.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can create invites' });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('User')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Generate token and unique passkey (e.g. "B9F8D2")
    const token = crypto.randomBytes(32).toString('hex');
    const passkey = crypto.randomBytes(3).toString('hex').toUpperCase();
    const expiration = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    
    // Store in invoiceNote as: ADMIN_INVITE:expiration:token:passkey
    const invoiceNote = `ADMIN_INVITE:${expiration}:${token}:${passkey}`;

    // Store invite record in CorporateInvite table
    const { error: inviteError } = await supabase
      .from('CorporateInvite')
      .insert({
        email,
        invitedBy: inviterId,
        invoiceNote,
        accepted: false
      });

    if (inviteError) {
      console.error(inviteError);
      return res.status(500).json({ error: 'Failed to create invite' });
    }

    const inviteLink = `http://localhost:3000/auth/admin-invite?token=${token}`;
    
    // Send email to the new admin including the unique passkey
    const emailHtml = `
      <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #e11d48;">FlowCapital Administration</h2>
        <p>You have been invited to join the FlowCapital system as a <strong>System Administrator</strong>.</p>
        <p>This is a highly restricted area. Please do not share this link or passkey with anyone.</p>
        
        <div style="margin: 25px 0; background: #0f172a; color: #fff; padding: 15px; border-radius: 6px; text-align: center; border: 1px solid #334155;">
          <p style="margin: 0 0 10px 0; color: #94a3b8; font-size: 13px; text-transform: uppercase; tracking-wider: 1px;">Your Unique Security Passkey</p>
          <strong style="font-size: 24px; color: #f59e0b; font-family: monospace; letter-spacing: 2px;">${passkey}</strong>
        </div>

        <div style="margin: 30px 0; text-align: center;">
          <a href="${inviteLink}" style="background-color: #e11d48; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Securely Accept Invitation</a>
        </div>
        <p style="color: #666; font-size: 12px; text-align: center;">This link and passkey will expire in 24 hours.</p>
      </div>
    `;

    const emailSent = await sendMail(email, "You've been invited to FlowCapital Command Center", emailHtml);
    if (!emailSent) {
       console.warn("Failed to send email to", email);
    }

    res.status(201).json({ message: 'Invite sent via email successfully', inviteLink, passkey });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const verifyInvite = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Search for the token in the invoiceNote field
    const { data: invites, error } = await supabase
      .from('CorporateInvite')
      .select('*')
      .like('invoiceNote', `ADMIN_INVITE:%:${token}%`);

    if (error || !invites || invites.length === 0) {
      return res.status(400).json({ error: 'Invalid invite link' });
    }

    const invite = invites[0];

    if (invite.accepted) {
      return res.status(400).json({ error: 'This invite has already been used' });
    }

    // Check expiration
    const parts = invite.invoiceNote.split(':');
    const expirationTime = parseInt(parts[1], 10);
    
    if (Date.now() > expirationTime) {
      return res.status(400).json({ error: 'This invite has expired' });
    }

    res.status(200).json({ email: invite.email, valid: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getTeam = async (req: Request, res: Response) => {
  try {
    // 1. Fetch all registered users in Supabase
    const { data: users, error: userError } = await supabase
      .from('User')
      .select('id, email, role, name, companyName, kycStatus, createdAt')
      .order('createdAt', { ascending: false });

    if (userError) throw userError;

    // 2. Fetch all admin invites (active or pending)
    const { data: invites, error: inviteError } = await supabase
      .from('CorporateInvite')
      .select('*')
      .like('invoiceNote', 'ADMIN_INVITE:%');

    if (inviteError) throw inviteError;

    // 3. Parse invitation details
    const parsedInvites = (invites || []).map((inv: any) => {
      const parts = (inv.invoiceNote || '').split(':');
      const expiration = parseInt(parts[1], 10) || 0;
      const token = parts[2] || '';
      const passkey = parts[3] || '';
      
      let status = 'PENDING';
      if (inv.accepted) {
        status = 'ACCEPTED';
      } else if (Date.now() > expiration) {
        status = 'EXPIRED';
      }

      return {
        id: inv.id,
        email: inv.email,
        invitedBy: inv.invitedBy,
        createdAt: inv.createdAt,
        accepted: inv.accepted,
        expiration,
        passkey,
        status
      };
    });

    res.status(200).json({
      active: users || [],
      invites: parsedInvites
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const actorId = (req as any).user.userId;

    if (id === actorId) {
      return res.status(400).json({ error: 'You cannot revoke or delete your own administrative account' });
    }

    // Verify the actor is an ADMIN
    const { data: actor } = await supabase
      .from('User')
      .select('role')
      .eq('id', actorId)
      .single();

    if (!actor || actor.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied. Admins only.' });
    }

    // Find user's invoices first
    const { data: userInvoices } = await supabase.from('Invoice').select('id').eq('supplierId', id);
    const invoiceIds = (userInvoices || []).map((inv: any) => inv.id);

    // 1. Delete transactions linked to user or user's invoices
    await supabase.from('Transaction').delete().eq('userId', id);
    if (invoiceIds.length > 0) {
      await supabase.from('Transaction').delete().in('invoiceId', invoiceIds);
    }

    // 2. Delete investments linked to user or user's invoices
    await supabase.from('Investment').delete().eq('investorId', id);
    if (invoiceIds.length > 0) {
      await supabase.from('Investment').delete().in('invoiceId', invoiceIds);
      await supabase.from('RiskScore').delete().in('invoiceId', invoiceIds);
      await supabase.from('BlockchainRecord').delete().in('invoiceId', invoiceIds);
    }

    // 3. Delete invoices
    await supabase.from('Invoice').delete().eq('supplierId', id);

    // 4. Delete user's wallet, KYC, invites, and profile
    await supabase.from('Wallet').delete().eq('userId', id);
    await supabase.from('KYCDocument').delete().eq('userId', id);
    await supabase.from('CorporateInvite').delete().eq('invitedBy', id);

    // 5. Finally delete the user row from User table
    const { error } = await supabase.from('User').delete().eq('id', id);
    if (error) throw error;

    res.status(200).json({ message: 'User deleted successfully from Supabase database' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ error: 'Failed to delete user from Supabase' });
  }
};

export const deleteInvite = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const actorId = (req as any).user.userId;

    // Verify the actor is an ADMIN
    const { data: actor } = await supabase
      .from('User')
      .select('role')
      .eq('id', actorId)
      .single();

    if (!actor || actor.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Permission denied. Admins only.' });
    }

    // Delete invite record from database
    const { error } = await supabase.from('CorporateInvite').delete().eq('id', id);
    if (error) throw error;

    res.status(200).json({ message: 'Invitation cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel invitation' });
  }
};

