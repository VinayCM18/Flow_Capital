import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Permission denied. Admins only.' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { id } = await context.params;
    if (id === user.userId) {
      return NextResponse.json({ error: 'You cannot revoke or delete your own administrative account' }, { status: 400 });
    }

    const { data: userInvoices } = await supabase.from('Invoice').select('id').eq('smeId', id);
    const invoiceIds = (userInvoices || []).map((inv: any) => inv.id);

    await supabase.from('Transaction').delete().eq('userId', id);
    await supabase.from('Investment').delete().eq('investorId', id);
    if (invoiceIds.length > 0) {
      await supabase.from('Investment').delete().in('invoiceId', invoiceIds);
      await supabase.from('RiskScore').delete().in('invoiceId', invoiceIds);
      await supabase.from('BlockchainRecord').delete().in('invoiceId', invoiceIds);
    }
    await supabase.from('Invoice').delete().eq('smeId', id);
    await supabase.from('Wallet').delete().eq('userId', id);
    await supabase.from('KYCDocument').delete().eq('userId', id);
    await supabase.from('CorporateInvite').delete().eq('invitedBy', id);

    const { error } = await supabase.from('User').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ message: 'User deleted successfully from Supabase database' }, { status: 200 });
  } catch (err) {
    console.error('DELETE /api/admin/user/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete user from Supabase' }, { status: 500 });
  }
}
