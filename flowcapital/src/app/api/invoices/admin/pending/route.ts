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

    const { data: invoices, error } = await supabase
      .from('Invoice')
      .select('*, owner:User!Invoice_smeId_fkey(id, email, name, companyName), riskScore:RiskScore(*)')
      .in('status', ['PENDING_VERIFICATION'])
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('GET /api/invoices/admin/pending error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(invoices || [], { status: 200 });
  } catch (err) {
    console.error('GET /api/invoices/admin/pending exception:', err);
    return NextResponse.json({ error: 'Failed to fetch pending invoices' }, { status: 500 });
  }
}
