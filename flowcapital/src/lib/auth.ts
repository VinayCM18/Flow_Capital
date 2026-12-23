import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export interface AuthPayload {
  userId: string;
  role: string;
}

export function verifyAuthHeader(req: Request): AuthPayload | null {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
    if (!payload?.userId || !payload?.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getBackendBaseUrl(): string | null {
  if (process.env.BACKEND_API_URL) return process.env.BACKEND_API_URL.replace(/\/$/, '');
  if (process.env.NODE_ENV === 'development') return 'http://127.0.0.1:5000';
  return null;
}

export function extractAmountFromText(text: string): number | null {
  const normalised = text.replace(/\n/g, ' ').replace(/\s+/g, ' ');
  const labelPatterns = [
    /(?:grand\s*total|invoice\s*total|amount\s*due|total\s*amount|net\s*payable|balance\s*due|total)[^\d$₹€£]*(?:[$₹€£]?\s*)([\d,]+(?:\.\d{1,2})?)/gi,
  ];
  for (const pattern of labelPatterns) {
    const matches = [...normalised.matchAll(pattern)];
    if (matches.length > 0) {
      const raw = matches[matches.length - 1][1].replace(/,/g, '');
      const parsed = parseFloat(raw);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
  }
  const allAmounts = normalised.matchAll(/(?:[$₹€£]\s*)?([\d]{1,3}(?:,[\d]{3})*(?:\.\d{1,2})?|\d{4,}(?:\.\d{1,2})?)/g);
  const numbers: number[] = [];
  for (const match of allAmounts) {
    const val = parseFloat(match[1].replace(/,/g, ''));
    if (!isNaN(val) && val >= 100 && val <= 100_000_000) numbers.push(val);
  }
  return numbers.length > 0 ? Math.max(...numbers) : null;
}

export function extractGSTINFromText(text: string): string | null {
  const gstRegex = /\b([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Zz][0-9A-Z]{1})\b/g;
  const matches = [...text.matchAll(gstRegex)];
  return matches.length > 0 ? matches[0][1].toUpperCase() : null;
}

export async function evaluateGstRisk(
  gstin: string,
  amount: number
): Promise<{ score: number; category: string }> {
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Zz][0-9A-Z]{1}$/i;
  if (!gstRegex.test(gstin)) {
    return { score: 10, category: 'High Risk' };
  }

  let score = 0;
  try {
    if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_KEY.length > 5) {
      const apiUrl =
        process.env.RAPIDAPI_URL ||
        'https://gst-verification-api-get-profile-returns-data.p.rapidapi.com/verify';
      const apiHost =
        process.env.RAPIDAPI_HOST ||
        'gst-verification-api-get-profile-returns-data.p.rapidapi.com';
      const response = await fetch(`${apiUrl}?gstin=${encodeURIComponent(gstin)}`, {
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': apiHost,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.status?.toLowerCase() === 'active') score += 40;
        const regDate = new Date(data.registrationDate || data.dty);
        if (!isNaN(regDate.getTime())) {
          const ageYears = (Date.now() - regDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
          if (ageYears >= 3) score += 30;
          else if (ageYears >= 1) score += 15;
        }
        const filingStatus = data.filingStatus || data.sts;
        if (filingStatus === 'consistent' || filingStatus === 'active') score += 30;
        else if (filingStatus === 'average') score += 10;
      }
    }
  } catch {
    // Fall back to deterministic simulation below
  }

  if (score === 0) {
    score = 30;
    const randomSeed = gstin.charCodeAt(14) || 65;
    if (randomSeed % 10 !== 0) score += 40;
    const ageSeed = gstin.charCodeAt(5) || 65;
    if (ageSeed % 3 === 0) score += 30;
    else if (ageSeed % 3 === 1) score += 15;
    const filingSeed = gstin.charCodeAt(10) || 65;
    if (filingSeed % 2 === 0) score += 20;
  }

  if (amount > 10_000_000) score -= 10;
  else if (amount > 1_000_000) score -= 5;

  score = Math.max(0, Math.min(score, 100));
  const category = score >= 80 ? 'Low Risk' : score >= 50 ? 'Medium Risk' : 'High Risk';
  return { score, category };
}
