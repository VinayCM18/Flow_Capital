import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { data: investments } = await supabase
      .from('Investment')
      .select('*, invoice:Invoice(*, riskScore:RiskScore(*))')
      .eq('investorId', user.userId)
      .order('createdAt', { ascending: false });

    return NextResponse.json(investments || [], { status: 200 });
  } catch (err) {
    console.error('GET /api/payment/investments error:', err);
    return NextResponse.json({ error: 'Failed to fetch investments' }, { status: 500 });
  }
}
