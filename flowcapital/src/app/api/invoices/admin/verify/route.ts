import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader, evaluateGstRisk } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { invoiceId, action } = await req.json();
    if (!invoiceId || !action) {
      return NextResponse.json({ error: 'invoiceId and action are required' }, { status: 400 });
    }

    const { data: invoice } = await supabase.from('Invoice').select('*').eq('id', invoiceId).maybeSingle();
    if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

    if (action === 'REJECT') {
      await supabase.from('Invoice').update({ status: 'DECLINED' }).eq('id', invoiceId);
      return NextResponse.json({ success: true, message: 'Invoice rejected and SME notified.' }, { status: 200 });
    }

    const risk = await evaluateGstRisk(invoice.gstNumber || 'MANUAL', invoice.amount);
    const category = risk.score >= 70 ? 'A' : risk.score >= 45 ? 'B' : 'C';

    const { data: existingRisk } = await supabase
      .from('RiskScore')
      .select('id')
      .eq('invoiceId', invoiceId)
      .maybeSingle();

    if (existingRisk) {
      await supabase.from('RiskScore').update({ score: risk.score, category }).eq('invoiceId', invoiceId);
    } else {
      await supabase.from('RiskScore').insert({ id: randomUUID(), invoiceId, score: risk.score, category });
    }

    const approvalId = randomUUID();
    await supabase.from('Invoice').update({ status: 'ACCEPTED' }).eq('id', invoiceId);

    return NextResponse.json(
      {
        success: true,
        message: 'Invoice approved as ACCEPTED. Awaiting corporate tokenization.',
        approvalId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/invoices/admin/verify error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
