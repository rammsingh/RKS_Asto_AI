import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { TierCode } from '@rks/shared';
import { ENV } from '../config.js';
import type { AppStore, BillingOrder, UserRecord } from '../store.js';
import type { BudgetGuardService } from './budgetGuard.js';

export type BillingItemType =
  | 'starter_monthly'
  | 'pro_monthly'
  | 'pro_annual'
  | 'session_1to1'
  | 'private_circle_annual'
  | 'blueprint_pdf';

export class BillingService {
  constructor(
    private store: AppStore,
    private budget: BudgetGuardService
  ) {}

  verifyWebhookSignature(rawBody: string, signatureHex: string, secret = ENV.razorpayWebhookSecret): boolean {
    if (!signatureHex) return false;
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signatureHex, 'utf8');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  }

  createOrder(
    user: UserRecord,
    itemType: BillingItemType,
    platform: 'web_razorpay' | 'web_wire' | 'ios_iap' | 'android_iap',
    currency: 'INR' | 'USD'
  ): BillingOrder {
    if (itemType === 'private_circle_annual' && !this.store.featureFlags.enable_stage4_retainer) {
      throw new Error('Stage 4 Private Circle is currently gated behind feature flag.');
    }
    if (itemType === 'blueprint_pdf' && !this.store.featureFlags.enable_blueprint_pdf) {
      throw new Error('Blueprint PDF offer is currently disabled.');
    }

    const priceMap: Record<BillingItemType, { inr: number; usd: number }> = {
      starter_monthly: { inr: 199, usd: 4.99 },
      pro_monthly: { inr: 699, usd: 19.99 },
      pro_annual: { inr: 5999, usd: 179 },
      session_1to1: { inr: 5000, usd: 120 },
      private_circle_annual: { inr: 60000, usd: 1200 },
      blueprint_pdf: { inr: 499, usd: 9.99 },
    };

    const baseAmount = currency === 'INR' ? priceMap[itemType].inr : priceMap[itemType].usd;
    const isExportLut = currency === 'USD';
    const gstAmount = isExportLut ? 0 : Number((baseAmount * 0.18).toFixed(2));
    const totalAmount = Number((baseAmount + gstAmount).toFixed(2));

    const order: BillingOrder = {
      id: randomUUID(),
      userId: user.id,
      invoiceNumber: this.store.nextInvoiceNumber(),
      itemType,
      platform,
      baseAmount,
      gstAmount,
      totalAmount,
      currency,
      isExportLut,
      gatewayRef: `gw_${randomUUID().slice(0, 12)}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.store.orders.set(order.id, order);
    return order;
  }

  async captureOrder(orderId: string, gatewayRef: string): Promise<{ order: BillingOrder; idempotent: boolean }> {
    if (this.store.processedGatewayRefs.has(gatewayRef)) {
      const existing = Array.from(this.store.orders.values()).find((o) => o.gatewayRef === gatewayRef);
      if (existing) return { order: existing, idempotent: true };
    }

    const order = this.store.orders.get(orderId);
    if (!order) throw new Error('Order not found');
    if (order.status === 'captured') return { order, idempotent: true };

    order.status = 'captured';
    order.gatewayRef = gatewayRef;
    this.store.processedGatewayRefs.add(gatewayRef);

    const user = this.store.users.get(order.userId);
    if (user) {
      const prevTier = user.tierCode;
      const tierUpgrade: Partial<Record<string, TierCode>> = {
        starter_monthly: 'starter',
        pro_monthly: 'pro',
        pro_annual: 'pro',
        private_circle_annual: 'private_circle',
      };
      const targetTier = tierUpgrade[order.itemType];
      if (targetTier) {
        user.tierCode = targetTier;
        user.monthlyChatUsed = 0;
        user.monthlyVoiceSecUsed = 0;
      }

      const revInr = order.currency === 'USD' ? order.baseAmount * ENV.fxUsdInr : order.baseAmount;
      this.store.funnelEvents.push({
        id: randomUUID(),
        userId: user.id,
        fromStage: prevTier,
        toStage: targetTier ?? order.itemType,
        triggerReason: 'payment_captured',
        revenueInr: Number(revInr.toFixed(2)),
        createdAt: new Date().toISOString(),
      });

      const feePct = order.platform.includes('iap') ? 0.15 : 0.025;
      await this.budget.recordSpend('payment_fees', Number((revInr * feePct).toFixed(2)));
    }

    return { order, idempotent: false };
  }
}
