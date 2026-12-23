export function extractAmountFromText(text: string): number | null {
  const normalised = text.replace(/\n/g, ' ').replace(/\s+/g, ' ');

  const labelPatterns = [
    /(?:grand\s*total|invoice\s*total|amount\s*due|total\s*amount|net\s*payable|balance\s*due|total\s*payable|total)[^\d$₹€£]*(?:[$₹€£]|rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/gi,
  ];

  for (const pattern of labelPatterns) {
    const matches = [...normalised.matchAll(pattern)];
    if (matches.length > 0) {
      const raw = matches[matches.length - 1][1].replace(/,/g, '');
      const parsed = parseFloat(raw);
      if (!isNaN(parsed) && parsed >= 100 && parsed <= 100_000_000) return parsed;
    }
  }

  const allAmounts = normalised.matchAll(/(?:[$₹€£]|rs\.?|inr)?\s*([\d]{1,3}(?:,[\d]{2,3})*(?:\.\d{1,2})?|\d{4,}(?:\.\d{1,2})?)/gi);
  const numbers: number[] = [];

  for (const match of allAmounts) {
    const val = parseFloat(match[1].replace(/,/g, ''));
    if (!isNaN(val) && val >= 100 && val <= 100_000_000) {
      numbers.push(val);
    }
  }

  return numbers.length > 0 ? Math.max(...numbers) : null;
}

export function extractGSTINFromText(text: string): string | null {
  const cleaned = text.replace(/\s+/g, ' ').toUpperCase();
  const gstRegex = /\b([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z])\b/;
  const match = cleaned.match(gstRegex);
  return match ? match[1] : null;
}
