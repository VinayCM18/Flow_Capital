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

    const { data: deposits, error } = await supabase
      .from('Transaction')
      .select('*, user:User(id, email, name)')
      .eq('type', 'DEPOSIT')
      .in('status', ['PENDING_VERIFICATION', 'PENDING_PROOF_UPLOAD'])
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('GET /api/payment/admin/pending-deposits error:', error);
      return NextResponse.json({ error: 'Failed to fetch pending deposits' }, { status: 500 });
    }

    return NextResponse.json(deposits || [], { status: 200 });
  } catch (err) {
    console.error('GET /api/payment/admin/pending-deposits exception:', err);
    return NextResponse.json({ error: 'Failed to fetch pending deposits' }, { status: 500 });
  }
}
