import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { data: users, error: userError } = await supabase
      .from('User')
      .select('id, email, role, name, companyName, kycStatus, createdAt')
      .order('createdAt', { ascending: false });

    if (userError) throw userError;

    const { data: invites, error: inviteError } = await supabase
      .from('CorporateInvite')
      .select('*')
      .like('invoiceNote', 'ADMIN_INVITE:%');

    if (inviteError) throw inviteError;

    const parsedInvites = (invites || []).map((inv: any) => {
      const parts = (inv.invoiceNote || '').split(':');
      const expiration = parseInt(parts[1], 10) || 0;
      const passkey = parts[3] || '';
      let status = 'PENDING';
      if (inv.accepted) status = 'ACCEPTED';
      else if (Date.now() > expiration) status = 'EXPIRED';

      return {
        id: inv.id,
        email: inv.email,
        invitedBy: inv.invitedBy,
        createdAt: inv.createdAt,
        accepted: inv.accepted,
        expiration,
        passkey,
        status,
      };
    });

    return NextResponse.json({ active: users || [], invites: parsedInvites }, { status: 200 });
  } catch (err) {
    console.error('GET /api/admin/team error:', err);
    return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 });
  }
}
