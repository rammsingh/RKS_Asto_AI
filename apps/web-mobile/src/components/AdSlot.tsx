import { useEffect } from 'react';

interface AdSlotProps {
  slotId?: string;
  format?: 'horizontal' | 'rectangle' | 'sidebar';
  label?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Policy-safe ad placement component.
 * - Placed near public chart / Kundli / Panchang / Rashifal / Calendar windows (NEVER inside private AI chat threads).
 * - Renders a clean mock preview in local dev; switches to live Google AdSense when VITE_ADSENSE_CLIENT_ID is set.
 * - Hidden automatically for minor (<18) profiles when caller passes null/omits rendering.
 */
export function AdSlot({
  slotId = 'auto-slot',
  format = 'horizontal',
  label = 'Advertisement',
  className = '',
}: AdSlotProps) {
  const clientId = (import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined) || '';

  useEffect(() => {
    if (!clientId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore ad script init errors
    }
  }, [clientId]);

  const sizeCls =
    format === 'rectangle'
      ? 'min-h-[250px]'
      : format === 'sidebar'
      ? 'min-h-[200px]'
      : 'min-h-[90px]';

  if (clientId) {
    return (
      <div className={`w-full overflow-hidden rounded-2xl border border-gold/15 bg-white p-2 text-center ${className}`}>
        <div className="mb-1 text-[10px] uppercase tracking-wider text-muted">{label}</div>
        <ins
          className="adsbygoogle block"
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-gold/30 bg-elevated/60 px-4 py-3 text-center ${sizeCls} ${className}`}
      aria-label="Sponsored Ad Placement Preview"
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
        {label} · Sponsored Slot ({slotId})
      </span>
      <span className="mt-1 text-xs text-ivory/75">
        Your ad unit will appear here once <code className="rounded bg-white px-1 py-0.5 text-[10px] text-gold">VITE_ADSENSE_CLIENT_ID</code> is configured.
      </span>
    </div>
  );
}
