import { randomUUID } from 'node:crypto';
import { evaluateSafety, getLocaleStrings, type HelplineInfo } from '@rks/shared';
import type { VedicChart } from '@rks/astrology';
import { ENV } from '../config.js';
import type { AgentRecord, AppStore, UserRecord } from '../store.js';
import type { BudgetGuardService } from './budgetGuard.js';

export interface ChatReplyResult {
  messageId: string;
  sender: 'assistant' | 'system';
  text: string;
  blockedCategory?: 'crisis_self_harm' | 'sebi_market_tip' | 'romantic_nsfw';
  helplines?: HelplineInfo[];
  suppressUpsell: boolean;
  aiDisclosure: string;
  estCostInr: number;
  remainingMessages: number;
  upgradePrompt?: 'starter' | 'pro' | 'session_1to1';
}

export class AiChatService {
  constructor(
    private store: AppStore,
    private budget: BudgetGuardService
  ) {}

  async generateReply(
    user: UserRecord,
    agent: AgentRecord,
    userMessage: string,
    language: string,
    chart?: VedicChart
  ): Promise<ChatReplyResult> {
    const strings = getLocaleStrings(language);
    if (this.store.featureFlags.kill_switch_ai_chat) {
      return {
        messageId: randomUUID(),
        sender: 'system',
        text: 'AI chat is briefly paused for maintenance. Please try again shortly.',
        suppressUpsell: true,
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: 0,
      };
    }

    // 1. Pre-LLM safety override (Crisis, SEBI, Romantic/NSFW)
    const check = evaluateSafety(userMessage);
    if (check.blocked) {
      this.store.moderationEvents.unshift({
        id: randomUUID(),
        userId: user.id,
        channel: 'text',
        category: check.category,
        actionTaken: check.category === 'crisis_self_harm' ? 'helpline_shown' : 'refused',
        createdAt: new Date().toISOString(),
      });
      return {
        messageId: randomUUID(),
        sender: 'system',
        text: check.message,
        blockedCategory: check.category,
        helplines: check.category === 'crisis_self_harm' ? check.helplines : undefined,
        suppressUpsell: true,
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: this.getRemainingQuota(user),
      };
    }

    // 2. Enforce tier quota
    const tier = this.store.tiers.get(user.tierCode)!;
    const remainingBefore = this.getRemainingQuota(user);
    if (remainingBefore <= 0) {
      this.store.funnelEvents.push({
        id: randomUUID(),
        userId: user.id,
        fromStage: user.tierCode,
        toStage: user.tierCode === 'free' ? 'starter' : 'pro',
        triggerReason: 'chat_quota_hit',
        revenueInr: 0,
        createdAt: new Date().toISOString(),
      });
      return {
        messageId: randomUUID(),
        sender: 'system',
        text:
          user.tierCode === 'free'
            ? 'You have completed your 5 complimentary questions. Continue with Starter Clarity for 40 monthly questions and voice preview.'
            : 'Monthly message quota reached. Upgrade to Pro Executive for 100 monthly questions and extended AI voice.',
        suppressUpsell: false,
        upgradePrompt: user.tierCode === 'free' ? 'starter' : 'pro',
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: 0,
      };
    }

    // 3. Direct Gemini 3.5 Flash-Lite cost model (60% cached input, ~120 output tokens)
    const compactMode = this.store.budgetGuardrails.get('ai_text')?.autoActionMode === 'compact_context';
    const inputTokens = compactMode ? 650 : 1000;
    const cachedTokens = Math.round(inputTokens * 0.6);
    const uncachedTokens = inputTokens - cachedTokens;
    const outputTokens = compactMode ? 85 : 120;
    const estCostUsd = (cachedTokens * 0.03 + uncachedTokens * 0.3 + outputTokens * 2.5) / 1_000_000;
    const estCostInr = Number((estCostUsd * ENV.fxUsdInr).toFixed(4));

    const replyText = this.buildMockReply(agent, userMessage, chart);

    if (tier.isLifetimeChatCap) user.lifetimeChatUsed += 1;
    else user.monthlyChatUsed += 1;

    const assistantMsgId = randomUUID();
    this.store.messages.push(
      { id: randomUUID(), userId: user.id, agentSlug: agent.slug, sender: 'user', text: userMessage, createdAt: new Date().toISOString(), estCostInr: 0 },
      { id: assistantMsgId, userId: user.id, agentSlug: agent.slug, sender: 'assistant', text: replyText, createdAt: new Date().toISOString(), estCostInr }
    );

    await this.budget.recordSpend('ai_text', estCostInr);

    const remainingAfter = this.getRemainingQuota(user);
    const highIntent = /\b(marriage|career switch|relocat|business launch|new job)\b/i.test(userMessage);
    const upgradePrompt =
      remainingAfter === 0 && user.tierCode === 'free'
        ? 'starter'
        : user.tierCode === 'starter' && remainingAfter <= 10
        ? 'pro'
        : highIntent && (user.tierCode === 'pro' || user.tierCode === 'private_circle')
        ? 'session_1to1'
        : undefined;

    return {
      messageId: assistantMsgId,
      sender: 'assistant',
      text: replyText,
      suppressUpsell: false,
      aiDisclosure: strings.aiDisclosure,
      estCostInr,
      remainingMessages: remainingAfter,
      upgradePrompt,
    };
  }

  getRemainingQuota(user: UserRecord): number {
    const tier = this.store.tiers.get(user.tierCode);
    if (!tier) return 0;
    const used = tier.isLifetimeChatCap ? user.lifetimeChatUsed : user.monthlyChatUsed;
    return Math.max(0, tier.monthlyChatLimit - used);
  }

  private buildMockReply(agent: AgentRecord, userMessage: string, chart?: VedicChart): string {
    if (agent.agentMode === 'clarity') {
      return `That sounds genuinely heavy to carry right now, and pausing to put it into words is a strong first step. What remains in your control today is your pace and next small choice. Right now, take 2 minutes for slow breathing, drink a glass of water, and consider texting one trusted friend or family member simply to say hello.`;
    }
    const chartSummary = chart
      ? `Based on your ${chart.ascendantSign} Ascendant and ${chart.moonSign} Moon (${chart.moonNakshatra}), `
      : '';
    const shortQ = userMessage.slice(0, 60);
    return `${chartSummary}approach "${shortQ}" with steady focus rather than urgency. Current planetary rhythms favour thoughtful planning, calm communication, and reviewing practical milestones before committing. Consider writing down your top two priorities for the next 7 days and acting on the clearest one first.`;
  }
}
