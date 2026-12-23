import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    let query = supabase
      .from('Invoice')
      .select(
        '*, riskScore:RiskScore(*), sme:User!Invoice_smeId_fkey(id,email,name,companyName), corporateBuyer:User!Invoice_buyerId_fkey(id,name,companyName,email)'
      );

    if (user.role === 'SME') {
      query = query.eq('smeId', user.userId);
    } else if (user.role === 'ENTERPRISE') {
      query = query.eq('buyerId', user.userId);
    } else if (user.role === 'INVESTOR') {
      query = query.in('status', ['ACCEPTED', 'TOKENIZED', 'FUNDED']);
    }

    const { data: invoices, error } = await query.order('createdAt', { ascending: false });
    if (error) {
      console.error('GET /api/invoices error:', error);
      return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }

    const formatted = (invoices || []).map((inv: any) => ({
      ...inv,
      riskScore: Array.isArray(inv.riskScore) ? inv.riskScore[0] : inv.riskScore,
      blockchainRecord: Array.isArray(inv.blockchainRecord) ? inv.blockchainRecord[0] : inv.blockchainRecord,
    }));

    return NextResponse.json(formatted, { status: 200 });
  } catch (err) {
    console.error('GET /api/invoices exception:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
