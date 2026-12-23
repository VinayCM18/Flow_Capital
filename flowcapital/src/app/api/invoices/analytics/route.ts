import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'SME') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { data: invoices } = await supabase
      .from('Invoice')
      .select('*, riskScore:RiskScore(*)')
      .eq('smeId', user.userId);

    if (!invoices) {
      return NextResponse.json({ trendData: [], totalVolume: 0, avgRisk: 0 }, { status: 200 });
    }

    const monthlyMap: Record<string, { funded: number; pending: number }> = {};
    invoices.forEach((inv: any) => {
      const month = new Date(inv.createdAt).toLocaleString('en-US', { month: 'short' });
      if (!monthlyMap[month]) monthlyMap[month] = { funded: 0, pending: 0 };
      if (['FUNDED', 'SETTLED', 'ACCEPTED'].includes(inv.status)) {
        monthlyMap[month].funded += inv.amount;
      } else {
        monthlyMap[month].pending += inv.amount;
      }
    });

    const trendData = Object.entries(monthlyMap).map(([month, data]) => ({ month, ...data }));
    const normalized = invoices.map((i: any) => ({
      ...i,
      riskScore: Array.isArray(i.riskScore) ? i.riskScore[0] : i.riskScore,
    }));
    const withRisk = normalized.filter((i: any) => i.riskScore);

    return NextResponse.json(
      {
        trendData,
        totalVolume: normalized.reduce((acc: number, inv: any) => acc + inv.amount, 0),
        avgRisk:
          withRisk.length > 0
            ? withRisk.reduce((acc: number, i: any) => acc + i.riskScore.score, 0) / withRisk.length
            : 0,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('GET /api/invoices/analytics error:', err);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
