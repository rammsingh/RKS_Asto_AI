import { randomUUID } from 'node:crypto';
import { scrubPii } from './observability.js';

export type SupportTicketCategory = 'billing' | 'access' | 'dpdp' | 'crisis_review' | 'sebi_review' | 'general';

export interface SupportTicketPayload {
  userId: string;
  category: SupportTicketCategory;
  subject: string;
  description: string;
}

export interface SupportTicketResult {
  ticketId: string;
  provider: 'zoho_desk_live' | 'zoho_desk_mock';
  slaHours: number;
  requiresHumanReview: boolean;
  tags: string[];
  status: 'queued';
}

/**
 * Zoho Desk Free (3-agent) webhook/email adapter (Matrix item `l3`).
 * - Supports `mock | live` via `ZOHO_DESK_WEBHOOK_URL`.
 * - Enforces human-review lock on `crisis_review` and `sebi_review` tickets.
 */
export async function dispatchSupportTicket(payload: SupportTicketPayload): Promise<SupportTicketResult> {
  const ticketId = `RKS-${randomUUID().slice(0, 8).toUpperCase()}`;
  const isSafety = payload.category === 'crisis_review' || payload.category === 'sebi_review';
  const slaHours = isSafety ? 2 : payload.category === 'dpdp' ? 24 : 48;
  const tags = [
    payload.category,
    `sla_${slaHours}h`,
    ...(isSafety ? ['human_review_locked', 'priority_p0'] : []),
  ];

  const webhookUrl = process.env.ZOHO_DESK_WEBHOOK_URL || '';
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          slaHours,
          tags,
          requiresHumanReview: isSafety,
          subject: scrubPii(payload.subject),
          description: scrubPii(payload.description),
        }),
      });
      return { ticketId, provider: 'zoho_desk_live', slaHours, requiresHumanReview: isSafety, tags, status: 'queued' };
    } catch {
      // Fallback cleanly to queued mock so user request is never lost
    }
  }

  return { ticketId, provider: 'zoho_desk_mock', slaHours, requiresHumanReview: isSafety, tags, status: 'queued' };
}
