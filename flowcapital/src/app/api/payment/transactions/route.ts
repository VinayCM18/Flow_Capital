import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { data: transactions } = await supabase
      .from('Transaction')
      .select('*')
      .eq('userId', user.userId)
      .order('createdAt', { ascending: false })
      .limit(20);

    return NextResponse.json(transactions || [], { status: 200 });
  } catch (err) {
    console.error('GET /api/payment/transactions error:', err);
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}
