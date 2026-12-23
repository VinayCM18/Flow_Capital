import { NextResponse } from 'next/server';
import { inflateSync } from 'zlib';
import {
  verifyAuthHeader,
  getBackendBaseUrl,
  extractAmountFromText,
  extractGSTINFromText,
} from '@/lib/auth';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const chunks: string[] = [];
  const raw = buffer.toString('latin1');

  // Collect literal strings inside uncompressed PDF content
  const addPdfStrings = (content: string) => {
    const parenMatches = content.match(/\((?:\\.|[^\\()])*\)/g);
    if (parenMatches) {
      for (const m of parenMatches) {
        const cleaned = m
          .slice(1, -1)
          .replace(/\\n/g, ' ')
          .replace(/\\r/g, ' ')
          .replace(/\\\(/g, '(')
          .replace(/\\\)/g, ')')
          .replace(/\\\\/g, '\\');
        if (cleaned.trim()) chunks.push(cleaned);
      }
    }
  };

  addPdfStrings(raw);

  // Also decompress FlateDecode PDF streams (standard compressed PDFs)
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamRegex.exec(raw)) !== null) {
    try {
      const streamBytes = Buffer.from(match[1], 'latin1');
      const inflated = inflateSync(streamBytes).toString('latin1');
      addPdfStrings(inflated);
    } catch {
      // Non-FlateDecode or binary stream — skip
    }
  }

  return chunks.join(' ');
}

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!['SME', 'ENTERPRISE', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden: Insufficient privileges' }, { status: 403 });
    }

    const incomingForm = await req.formData();
    const file = incomingForm.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds the 10 MB limit.' }, { status: 400 });
    }

    // Forward to Express backend when available (uses full pdf-parse v2 + Tesseract OCR)
    const backendUrl = getBackendBaseUrl();
    if (backendUrl) {
      try {
        const proxyForm = new FormData();
        proxyForm.append('file', file, file.name);
        const proxyRes = await fetch(`${backendUrl}/api/invoices/scan`, {
          method: 'POST',
          headers: { Authorization: req.headers.get('authorization') || '' },
          body: proxyForm,
        });
        const data = await proxyRes.json();
        return NextResponse.json(data, { status: proxyRes.status });
      } catch (proxyErr) {
        console.warn('[Scan] Express backend unavailable, using serverless fallback:', proxyErr);
      }
    }

    // Serverless fallback for PDF text extraction on Vercel (no native binaries)
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    let detectedAmount: number | null = null;
    let gstNumber: string | null = null;

    if (isPdf) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const text = extractTextFromPdfBuffer(buffer);
      detectedAmount = extractAmountFromText(text);
      gstNumber = extractGSTINFromText(text);
    }

    if (!detectedAmount) {
      return NextResponse.json(
        {
          success: false,
          message: 'Could not auto-detect amount — please enter it manually.',
          detectedAmount: null,
          buyer: null,
          date: null,
          gstNumber: gstNumber || null,
        },
        { status: 200 }
      );
    }

    const tokenCount = detectedAmount / 1000;
    return NextResponse.json(
      {
        success: true,
        detectedAmount,
        buyer: null,
        date: null,
        gstNumber: gstNumber || null,
        tokenCount,
        tokenPrice: 1000,
        message: `Detected amount ₹${detectedAmount.toLocaleString()} → ${tokenCount} tokens at ₹1,000 each`,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[Scan] Error:', err);
    return NextResponse.json({ error: 'Failed to process invoice file' }, { status: 500 });
  }
}
