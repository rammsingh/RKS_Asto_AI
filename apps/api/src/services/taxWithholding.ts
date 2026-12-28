export type TaxWithholdingMode =
  | 'professional_393_6iii'
  | 'technical_393_6iii'
  | 'commission_393_1ii'
  | 'ecommerce_393_8v';

export interface TdsCalculationInput {
  mode: TaxWithholdingMode;
  fyCumulativeBeforeInr: number;
  payoutGrossInr: number;
  hasValidPan: boolean;
}

export interface TdsCalculationResult {
  tdsSection: string;
  appliedRatePct: number;
  tdsAmountInr: number;
  netPayableInr: number;
  thresholdCrossed: boolean;
  noPanFallbackApplied: boolean;
}

const RULES: Record<TaxWithholdingMode, { section: string; ratePct: number; thresholdInr: number }> = {
  professional_393_6iii: { section: '393(1)[6(iii)]', ratePct: 10, thresholdInr: 50000 },
  technical_393_6iii: { section: '393(1)[6(iii)]', ratePct: 2, thresholdInr: 50000 },
  commission_393_1ii: { section: '393(1)[1(ii)]', ratePct: 2, thresholdInr: 20000 },
  ecommerce_393_8v: { section: '393(1)[8(v)]', ratePct: 0.1, thresholdInr: 500000 },
};

/** CA-configurable TDS calculation engine (Income-tax Act, 2025 Section 393 & Section 397(2)). */
export function calculateTdsWithholding(input: TdsCalculationInput): TdsCalculationResult {
  const rule = RULES[input.mode];
  const fyTotal = input.fyCumulativeBeforeInr + input.payoutGrossInr;
  const thresholdCrossed = fyTotal > rule.thresholdInr;
  if (!thresholdCrossed) {
    return {
      tdsSection: rule.section,
      appliedRatePct: 0,
      tdsAmountInr: 0,
      netPayableInr: Number(input.payoutGrossInr.toFixed(2)),
      thresholdCrossed: false,
      noPanFallbackApplied: false,
    };
  }
  const noPanFallbackApplied = !input.hasValidPan;
  const appliedRatePct = noPanFallbackApplied ? Math.max(20, rule.ratePct) : rule.ratePct;
  const tdsAmountInr = Number(((input.payoutGrossInr * appliedRatePct) / 100).toFixed(2));
  return {
    tdsSection: rule.section,
    appliedRatePct,
    tdsAmountInr,
    netPayableInr: Number((input.payoutGrossInr - tdsAmountInr).toFixed(2)),
    thresholdCrossed: true,
    noPanFallbackApplied,
  };
}
