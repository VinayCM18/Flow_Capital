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
    const { error } = await supabase.from('CorporateInvite').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ message: 'Invitation cancelled successfully' }, { status: 200 });
  } catch (err) {
    console.error('DELETE /api/admin/invite/[id] error:', err);
    return NextResponse.json({ error: 'Failed to cancel invitation' }, { status: 500 });
  }
}
