import { NextResponse } from 'next/server';
import { inflateSync } from 'zlib';
import {
  verifyAuthHeader,
  getBackendBaseUrl,
  extractAmountFromText,
  extractGSTINFromText,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function decodePdfLiteral(str: string): string {
  return str
    .replace(/\\(\d{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function decodeHexString(hexRaw: string, cmap: Map<string, string>): string {
  const hex = hexRaw.replace(/\s+/g, '').toUpperCase();
  if (!hex) return '';

  // Try 4-hex-digit (2-byte CID) CMap lookup first, then 2-hex-digit (1-byte)
  if (cmap.size > 0) {
    let mapped = '';
    let hits = 0;
    const step = hex.length % 4 === 0 ? 4 : 2;
    for (let i = 0; i + step <= hex.length; i += step) {
      const key = hex.slice(i, i + step);
      const val = cmap.get(key);
      if (val !== undefined) {
        mapped += val;
        hits++;
      } else if (step === 4) {
        const code = parseInt(key, 16);
        if (code >= 0x20 && code <= 0x7e) mapped += String.fromCharCode(code);
      }
    }
    if (hits > 0) return mapped;
  }

  // UTF-16BE with BOM
  if (hex.startsWith('FEFF')) {
    let out = '';
    for (let i = 4; i + 4 <= hex.length; i += 4) {
      out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
    }
    return out;
  }

  // Fallback ASCII/Latin-1 bytes
  let out = '';
  for (let i = 0; i + 2 <= hex.length; i += 2) {
    const code = parseInt(hex.slice(i, i + 2), 16);
    if (code >= 0x20 && code <= 0x7e) out += String.fromCharCode(code);
  }
  return out;
}

function parseToUnicodeCMaps(contents: string[]): Map<string, string> {
  const cmap = new Map<string, string>();
  const hexToUnicode = (hex: string) => {
    const clean = hex.replace(/\s+/g, '');
    let out = '';
    for (let i = 0; i + 4 <= clean.length; i += 4) {
      out += String.fromCharCode(parseInt(clean.slice(i, i + 4), 16));
    }
    return out || (clean.length === 2 ? String.fromCharCode(parseInt(clean, 16)) : '');
  };

  for (const content of contents) {
    if (!content.includes('beginbfchar') && !content.includes('beginbfrange')) continue;

    // Parse bfchar sections
    const bfcharBlocks = content.matchAll(/beginbfchar([\s\S]*?)endbfchar/g);
    for (const block of bfcharBlocks) {
      const pairs = block[1].matchAll(/<([0-9A-Fa-f\s]+)>\s*<([0-9A-Fa-f\s]+)>/g);
      for (const [, src, dst] of pairs) {
        cmap.set(src.replace(/\s+/g, '').toUpperCase(), hexToUnicode(dst));
      }
    }

    // Parse bfrange sections
    const bfrangeBlocks = content.matchAll(/beginbfrange([\s\S]*?)endbfrange/g);
    for (const block of bfrangeBlocks) {
      const ranges = block[1].matchAll(/<([0-9A-Fa-f\s]+)>\s*<([0-9A-Fa-f\s]+)>\s*<([0-9A-Fa-f\s]+)>/g);
      for (const [, startHex, endHex, dstHex] of ranges) {
        const sClean = startHex.replace(/\s+/g, '');
        const eClean = endHex.replace(/\s+/g, '');
        const start = parseInt(sClean, 16);
        const end = parseInt(eClean, 16);
        const dstStart = parseInt(dstHex.replace(/\s+/g, ''), 16);
        if (!Number.isFinite(start) || !Number.isFinite(end) || end - start > 512) continue;
        for (let code = start; code <= end; code++) {
          const key = code.toString(16).toUpperCase().padStart(sClean.length, '0');
          cmap.set(key, String.fromCharCode(dstStart + (code - start)));
        }
      }
    }
  }
  return cmap;
}

function extractTextFromPdfBuffer(buffer: Buffer): string {
  const raw = buffer.toString('latin1');
  const candidateStreams: string[] = [];

  // Extract and decompress PDF streams (handles optional newline before endstream)
  const streamRegex = /stream(?:\r\n|\n|\r)([\s\S]*?)(?:\r\n|\n|\r)?endstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamRegex.exec(raw)) !== null) {
    const streamStr = match[1];
    const streamBuf = Buffer.from(streamStr, 'latin1');
    try {
      const inflated = inflateSync(streamBuf).toString('latin1');
      candidateStreams.push(inflated);
    } catch {
      // Uncompressed content stream or binary stream
      if (streamStr.includes('BT') || streamStr.includes('beginbfchar') || streamStr.includes('beginbfrange')) {
        candidateStreams.push(streamStr);
      }
    }
  }

  // Fallback: also inspect raw file for uncompressed BT...ET blocks
  if (candidateStreams.length === 0 && raw.includes('BT')) {
    candidateStreams.push(raw);
  }

  const cmap = parseToUnicodeCMaps(candidateStreams);
  const lines: string[] = [];

  for (const content of candidateStreams) {
    if (!content.includes('BT')) continue;
    const btBlocks = content.matchAll(/BT([\s\S]*?)ET/g);
    for (const [, block] of btBlocks) {
      let current = '';

      // Tokenize PDF text operators in order: TJ arrays, Tj strings, ' / " / Td / TD / T*
      const opRegex =
        /\[([\s\S]*?)\]\s*TJ|\((?:\\.|[^\\()])*\)\s*(?:Tj|'|")|<([0-9A-Fa-f\s]+)>\s*(?:Tj|'|")|(?:T\*|-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+T[dD])/g;

      let opMatch: RegExpExecArray | null;
      while ((opMatch = opRegex.exec(block)) !== null) {
        const token = opMatch[0];
        if (opMatch[1] !== undefined) {
          // TJ array: join adjacent strings, only add space on large negative kerning
          const inner = opMatch[1];
          const itemRegex = /\((?:\\.|[^\\()])*\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)/g;
          let item: RegExpExecArray | null;
          while ((item = itemRegex.exec(inner)) !== null) {
            if (item[2] !== undefined) {
              const kern = parseFloat(item[2]);
              if (kern < -120 && !current.endsWith(' ')) {
                current += ' ';
              }
            } else if (item[1] !== undefined) {
              current += decodeHexString(item[1], cmap);
            } else {
              current += decodePdfLiteral(item[0].slice(1, -1));
            }
          }
          current += ' ';
        } else if (opMatch[2] !== undefined) {
          current += decodeHexString(opMatch[2], cmap);
          if (token.endsWith("'") || token.endsWith('"')) current += '\n';
        } else if (token.startsWith('(')) {
          const innerEnd = token.lastIndexOf(')');
          current += decodePdfLiteral(token.slice(1, innerEnd));
          if (token.endsWith("'") || token.endsWith('"')) current += '\n';
        } else {
          // Td / TD / T* line/position shift
          if (current.trim() && !current.endsWith(' ')) current += ' ';
        }
      }

      const cleaned = current.replace(/\s+/g, ' ').trim();
      if (cleaned) lines.push(cleaned);
    }
  }

  return lines.join(' ');
}

export async function POST(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized — please sign in again.' }, { status: 401 });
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
          message: isPdf
            ? 'Could not auto-detect amount from this PDF (it may be scanned as an image) — please enter it manually.'
            : 'Image OCR requires the Express backend — please enter the amount manually or upload a text-based PDF.',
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
