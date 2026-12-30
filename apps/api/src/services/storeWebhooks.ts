/**
 * Google Play RTDN & Apple App Store Server Notifications V2 handlers (Matrix item `f5`).
 * Supports `mock | live` gating via env flags (`PLAY_RTDN_ENABLED`, `APPLE_S2S_V2_ENABLED`).
 */

export interface StoreWebhookOutcome {
  provider: 'google_play_rtdn' | 'apple_v2';
  mode: 'mock' | 'live';
  action: 'renew' | 'grace_period' | 'pause' | 'revoke' | 'ignored';
  subscriptionState: string;
}

export function handlePlayRtdnNotification(body: {
  notificationType?: number;
  subscriptionId?: string;
}): StoreWebhookOutcome {
  const mode = process.env.PLAY_RTDN_ENABLED === 'true' ? 'live' : 'mock';
  const t = Number(body.notificationType ?? 0);
  // Google Play RTDN notificationType codes:
  // 2=RENEWED, 4=PURCHASED, 6=IN_GRACE_PERIOD, 10=PAUSED, 12=REVOKED, 13=EXPIRED
  const action =
    t === 2 || t === 4 ? 'renew'
    : t === 6 ? 'grace_period'
    : t === 10 ? 'pause'
    : t === 12 || t === 13 ? 'revoke'
    : 'ignored';

  return {
    provider: 'google_play_rtdn',
    mode,
    action,
    subscriptionState: action === 'grace_period' ? 'grace_hold_keep_access' : action,
  };
}

export function handleAppleV2Notification(body: {
  notificationType?: string;
  subtype?: string;
}): StoreWebhookOutcome {
  const mode = process.env.APPLE_S2S_V2_ENABLED === 'true' ? 'live' : 'mock';
  const type = String(body.notificationType ?? '').toUpperCase();
  const subtype = String(body.subtype ?? '').toUpperCase();

  const action =
    type === 'DID_RENEW' || type === 'SUBSCRIBED' ? 'renew'
    : type === 'DID_FAIL_TO_RENEW' && subtype === 'GRACE_PERIOD' ? 'grace_period'
    : type === 'EXPIRED' || type === 'REVOKE' || type === 'REFUND' ? 'revoke'
    : 'ignored';

  return {
    provider: 'apple_v2',
    mode,
    action,
    subscriptionState: action === 'grace_period' ? 'billing_retry_grace' : action,
  };
}
