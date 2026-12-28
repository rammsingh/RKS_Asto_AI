import { randomUUID } from 'node:crypto';
import type { BudgetCategory } from '@rks/shared';
import { ENV } from '../config.js';
import { AppStore, currentMonthStart } from '../store.js';

const RANK = { ok: 0, warn_70: 1, crit_85: 2, cap_100: 3 } as const;

export interface BudgetDispatchPayload {
  categoryKey: BudgetCategory;
  displayName: string;
  level: 'warn_70' | 'crit_85' | 'cap_100';
  spendInr: number;
  capInr: number;
  pctUsed: number;
  channels: string[];
  adminEmail: string;
  adminPhone: string;
  actionApplied: string;
  subject: string;
  message: string;
}

export class BudgetGuardService {
  constructor(private store: AppStore) {}

  async recordSpend(
    categoryKey: BudgetCategory,
    amountInr: number,
    now = new Date()
  ): Promise<{ actionApplied: string; alerted: boolean; level: string }> {
    if (amountInr <= 0) return { actionApplied: 'none', alerted: false, level: 'ok' };
    const row = this.store.budgetGuardrails.get(categoryKey);
    if (!row) return { actionApplied: 'none', alerted: false, level: 'ok' };

    const month = currentMonthStart(now);
    if (row.billingMonth < month) {
      row.currentSpendInr = 0;
      row.lastAlertLevel = 'ok';
      row.autoActionMode = 'none';
      row.lastAlertAt = undefined;
      row.billingMonth = month;
    }

    row.currentSpendInr = Number((row.currentSpendInr + amountInr).toFixed(2));
    const pct = (row.currentSpendInr / row.monthlyCapInr) * 100;

    let newLevel: keyof typeof RANK = 'ok';
    if (pct >= 100) newLevel = 'cap_100';
    else if (pct >= row.criticalPct) newLevel = 'crit_85';
    else if (pct >= row.warnPct) newLevel = 'warn_70';

    const prevLevel = row.lastAlertLevel;
    const hoursSinceLast = row.lastAlertAt
      ? (now.getTime() - new Date(row.lastAlertAt).getTime()) / 3_600_000
      : 999;

    const shouldAlert =
      newLevel !== 'ok' &&
      (RANK[newLevel] > RANK[prevLevel] || (newLevel === 'cap_100' && hoursSinceLast >= 6));

    let actionApplied = row.autoActionMode;
    if (newLevel === 'cap_100') {
      actionApplied =
        categoryKey === 'ai_voice'
          ? 'route_sarvam_only'
          : categoryKey === 'ai_text'
          ? 'compact_context'
          : 'manual_review';
    }

    if (shouldAlert && newLevel !== 'ok') {
      const alertLevel = newLevel;
      const channels = alertLevel === 'warn_70' ? ['email'] : ['email', 'whatsapp', 'telegram'];
      row.lastAlertLevel = alertLevel;
      row.lastAlertAt = now.toISOString();
      row.autoActionMode = actionApplied;

      this.store.budgetAlertLogs.unshift({
        id: randomUUID(),
        categoryKey,
        alertLevel,
        spendInr: row.currentSpendInr,
        capInr: row.monthlyCapInr,
        pctUsed: Number(pct.toFixed(2)),
        channelsSent: channels,
        actionApplied,
        createdAt: now.toISOString(),
      });

      await this.dispatchWebhook({
        categoryKey,
        displayName: row.displayName,
        level: alertLevel,
        spendInr: row.currentSpendInr,
        capInr: row.monthlyCapInr,
        pctUsed: Number(pct.toFixed(1)),
        channels,
        adminEmail: ENV.adminAlertEmail,
        adminPhone: ENV.adminAlertWhatsapp,
        actionApplied,
        subject: `[RKS BUDGET ${alertLevel.toUpperCase()}] ${row.displayName}: ${pct.toFixed(1)}% used`,
        message: `Budget Alert: ${row.displayName} — ₹${row.currentSpendInr.toLocaleString('en-IN')} / ₹${row.monthlyCapInr.toLocaleString('en-IN')} (${pct.toFixed(1)}%). Action: ${actionApplied}`,
      });
    }

    return { actionApplied, alerted: shouldAlert, level: newLevel };
  }

  async sendTestAlert(categoryKey: BudgetCategory): Promise<BudgetDispatchPayload> {
    const row = this.store.budgetGuardrails.get(categoryKey);
    const payload: BudgetDispatchPayload = {
      categoryKey,
      displayName: row?.displayName ?? categoryKey,
      level: 'warn_70',
      spendInr: row?.currentSpendInr ?? 0,
      capInr: row?.monthlyCapInr ?? 100000,
      pctUsed: row ? Number(((row.currentSpendInr / row.monthlyCapInr) * 100).toFixed(1)) : 0,
      channels: ['email', 'whatsapp', 'telegram'],
      adminEmail: ENV.adminAlertEmail,
      adminPhone: ENV.adminAlertWhatsapp,
      actionApplied: 'test_ping',
      subject: `[RKS BUDGET TEST] ${row?.displayName ?? categoryKey}`,
      message: `Test alert triggered from Admin Command Center for ${categoryKey}.`,
    };
    await this.dispatchWebhook(payload);
    return payload;
  }

  private async dispatchWebhook(payload: BudgetDispatchPayload): Promise<void> {
    if (!ENV.n8nBudgetAlertWebhook) return;
    try {
      await fetch(ENV.n8nBudgetAlertWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RKS-Alert-Secret': ENV.webhookSecret,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Non-blocking alert failure; logged cleanly in prod telemetry
    }
  }

  getMarginDigest() {
    const capturedRevenue = Array.from(this.store.orders.values())
      .filter((o) => o.status === 'captured')
      .reduce((acc, o) => acc + (o.currency === 'USD' ? o.baseAmount * ENV.fxUsdInr : o.baseAmount), 0);
    const totalSpend = Array.from(this.store.budgetGuardrails.values()).reduce(
      (acc, g) => acc + g.currentSpendInr,
      0
    );
    const ebitda = capturedRevenue - totalSpend;
    const ebitdaPct = capturedRevenue > 0 ? Number(((ebitda / capturedRevenue) * 100).toFixed(1)) : 0;
    const corpTaxRate = 0.25168;
    const pat = ebitda > 0 ? ebitda * (1 - corpTaxRate) : ebitda;
    const patPct = capturedRevenue > 0 ? Number(((pat / capturedRevenue) * 100).toFixed(1)) : 0;
    return {
      generatedAt: new Date().toISOString(),
      fxUsdInr: ENV.fxUsdInr,
      capturedRevenueInr: Number(capturedRevenue.toFixed(2)),
      trackedSpendInr: Number(totalSpend.toFixed(2)),
      ebitdaInr: Number(ebitda.toFixed(2)),
      ebitdaPct,
      estPatInr: Number(pat.toFixed(2)),
      estPatPct: patPct,
      corpTaxRatePct: 25.168,
      targetFloor: { ebitdaPct: 35, patPct: 20 },
    };
  }
}
