import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader, evaluateGstRisk } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!['SME', 'ENTERPRISE', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden: Insufficient privileges' }, { status: 403 });
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json(
        { error: 'Database is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in your environment variables.' },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const buyerName = String(formData.get('buyerName') || '').trim();
    const buyerId = String(formData.get('buyerId') || '').trim();
    const dueDate = String(formData.get('dueDate') || '').trim();
    const manualAmountRaw = String(formData.get('manualAmount') || '').trim();
    const smeGstNumber = String(formData.get('smeGstNumber') || '').trim().toUpperCase();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds the 10 MB limit.' }, { status: 400 });
    }
    if (!buyerName || !dueDate) {
      return NextResponse.json({ error: 'buyerName and dueDate are required' }, { status: 400 });
    }
    if (!smeGstNumber) {
      return NextResponse.json({ error: 'smeGstNumber is required to perform risk verification' }, { status: 400 });
    }

    const date = new Date(dueDate);
    if (isNaN(date.getTime())) {
      return NextResponse.json({ error: 'Invalid due date' }, { status: 400 });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {
      return NextResponse.json({ error: 'Due date cannot be in the past. Please enter a future date.' }, { status: 400 });
    }

    const amount = parseFloat(manualAmountRaw);
    if (isNaN(amount) || amount < 1000) {
      return NextResponse.json(
        { error: 'Please enter a valid invoice amount (minimum ₹1,000).' },
        { status: 400 }
      );
    }

    const tokenCount = amount / 1000;
    const riskAnalysis = await evaluateGstRisk(smeGstNumber, amount);

    if (riskAnalysis.score < 50) {
      return NextResponse.json(
        {
          error: `Invoice Rejected. Your GST Risk Score is too low (${riskAnalysis.score}/100). Minimum required is 50.`,
          riskScore: riskAnalysis.score,
          reason: riskAnalysis.category,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const mimetype = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream');
    const imageUrl = `data:${mimetype};base64,${buffer.toString('base64')}`;

    const invoiceId = randomUUID();
    const { data: invoice, error: invoiceError } = await supabase
      .from('Invoice')
      .insert({
        id: invoiceId,
        amount,
        buyerName,
        buyerId: buyerId || null,
        dueDate: date.toISOString(),
        smeId: user.userId,
        status: 'PENDING_VERIFICATION',
        gstNumber: smeGstNumber,
        imageUrl,
        totalTokens: 0,
        availableTokens: 0,
        tokenPrice: 1000.0,
        erpSynced: false,
      })
      .select('*')
      .single();

    if (invoiceError) {
      console.error('[Upload] DB error:', invoiceError);
      return NextResponse.json(
        { error: 'Failed to create invoice in database' },
        { status: 500 }
      );
    }

    const tierMap: Record<string, string> = {
      'Low Risk': 'A',
      'Medium Risk': 'B',
      'High Risk': 'C',
    };
    const { error: riskError } = await supabase.from('RiskScore').insert({
      id: randomUUID(),
      score: riskAnalysis.score,
      category: tierMap[riskAnalysis.category] || 'C',
      invoiceId: invoice.id,
    });
    if (riskError) {
      console.error('[Upload] Failed to save Risk Score:', riskError);
    }

    return NextResponse.json(
      {
        message: `Invoice created. ${tokenCount} tokens will be generated when corporate accepts.`,
        invoiceId: invoice.id,
        amount: invoice.amount,
        tokenCount,
        riskScore: riskAnalysis.score,
        riskCategory: riskAnalysis.category,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Upload] Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
