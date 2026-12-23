import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { transactionId, action } = await req.json();
    const { data: tx } = await supabase.from('Transaction').select('*').eq('id', transactionId).maybeSingle();

    if (!tx || tx.type !== 'DEPOSIT' || !['PENDING_VERIFICATION', 'PENDING_PROOF_UPLOAD'].includes(tx.status)) {
      return NextResponse.json({ error: 'Transaction not awaiting verification' }, { status: 400 });
    }

    if (action === 'REJECT') {
      await supabase.from('Transaction').update({ status: 'REJECTED' }).eq('id', transactionId);
      return NextResponse.json({ success: true, message: 'Deposit rejected' }, { status: 200 });
    }

    const { data: wallet } = await supabase.from('Wallet').select('balance').eq('userId', tx.userId).maybeSingle();
    if (wallet) {
      await supabase.from('Wallet').update({ balance: wallet.balance + tx.amount }).eq('userId', tx.userId);
    }
    await supabase.from('Transaction').update({ status: 'COMPLETED' }).eq('id', transactionId);
    await supabase.from('User').update({ paymentBlockedUntil: null }).eq('id', tx.userId);

    return NextResponse.json(
      { success: true, message: `Deposit of ₹${tx.amount} disbursed successfully.` },
      { status: 200 }
    );
  } catch (err) {
    console.error('POST /api/payment/verify-deposit error:', err);
    return NextResponse.json({ error: 'Failed to verify deposit' }, { status: 500 });
  }
}
