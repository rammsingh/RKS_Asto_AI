import { randomUUID } from 'node:crypto';
import { ENV } from '../config.js';
import type { AppStore, UserRecord } from '../store.js';
import type { BudgetGuardService } from './budgetGuard.js';

export interface VoiceStartResult {
  allowed: boolean;
  reason?: string;
  sessionId?: string;
  provider?: 'sarvam' | 'elevenlabs';
  signedUrl?: string;
  maxAllowedSec?: number;
  burstEnabled: false;
}

export class HybridVoiceRouter {
  constructor(
    private store: AppStore,
    private budget: BudgetGuardService
  ) {}

  startSession(user: UserRecord, language: string): VoiceStartResult {
    if (this.store.featureFlags.kill_switch_voice) {
      return { allowed: false, reason: 'Voice calling is temporarily paused by administrator.', burstEnabled: false };
    }
    const tier = this.store.tiers.get(user.tierCode);
    if (!tier || tier.monthlyAiVoiceSec <= 0) {
      return {
        allowed: false,
        reason: 'Free tier includes 5 text questions only. Upgrade to Starter Clarity to unlock AI voice.',
        burstEnabled: false,
      };
    }

    const remaining = tier.monthlyAiVoiceSec - user.monthlyVoiceSecUsed;
    if (remaining < 15) {
      return {
        allowed: false,
        reason: 'Monthly priority voice allowance reached. Upgrade your plan or request a callback.',
        burstEnabled: false,
      };
    }

    const voiceGuard = this.store.budgetGuardrails.get('ai_voice');
    const forceSarvam = voiceGuard?.autoActionMode === 'route_sarvam_only';
    const isIndianLang = !['en-US', 'en-GB'].includes(language);

    let provider: 'sarvam' | 'elevenlabs' =
      forceSarvam || isIndianLang ? 'sarvam' : 'elevenlabs';

    // Redis semaphore equivalent: never trigger ElevenLabs burst billing ($0.16/min)
    if (provider === 'elevenlabs' && this.store.activeElevenConcurrent >= ENV.elevenMaxConcurrent) {
      provider = 'sarvam';
    }

    if (provider === 'elevenlabs') {
      this.store.activeElevenConcurrent += 1;
    }

    const sessionId = randomUUID();
    this.store.voiceSessions.push({
      id: sessionId,
      userId: user.id,
      provider,
      maxAllowedSec: remaining,
      connectedSec: 0,
      estCostInr: 0,
      status: 'active',
    });

    return {
      allowed: true,
      sessionId,
      provider,
      signedUrl: `wss://mock-${provider}.rksastro.local/session/${sessionId}`,
      maxAllowedSec: remaining,
      burstEnabled: false,
    };
  }

  async endSession(sessionId: string, connectedSec: number) {
    const sess = this.store.voiceSessions.find((s) => s.id === sessionId);
    if (!sess || sess.status !== 'active') return null;

    const billSec = Math.max(0, Math.min(connectedSec, sess.maxAllowedSec));
    const ratePerMinInr =
      sess.provider === 'sarvam'
        ? ENV.sarvamRatePerMinInr
        : ENV.elevenRatePerMinUsd * ENV.fxUsdInr;
    const estCostInr = billSec <= 5 ? 0 : Number(((billSec / 60) * ratePerMinInr).toFixed(2));

    sess.connectedSec = billSec;
    sess.estCostInr = estCostInr;
    sess.status = 'completed';

    if (sess.provider === 'elevenlabs' && this.store.activeElevenConcurrent > 0) {
      this.store.activeElevenConcurrent -= 1;
    }

    const user = this.store.users.get(sess.userId);
    if (user) {
      user.monthlyVoiceSecUsed += billSec;
    }

    if (estCostInr > 0) {
      await this.budget.recordSpend('ai_voice', estCostInr);
    }

    return sess;
  }
}
