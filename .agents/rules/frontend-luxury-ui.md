---
trigger: glob
globs: ["apps/web-mobile/**/*.{ts,tsx,css,html}"]
description: "Quiet-luxury UI design system, zero-ad policy, and Capacitor 9 cross-platform conventions"
---

# Frontend Quiet-Luxury UI Rules

1. **Palette & Aesthetic:**
   - Primary canvas: Deep Obsidian (`#0B0F17`), Surface: Charcoal Slate (`#141B26`), Elevated: `#1B2433`.
   - Accent: Muted Champagne Gold (`#C8A45D`), Primary Text: Warm Ivory (`#F5F1E8`), Muted Text: `#9BA3B4`.
   - Support crisp Latin + Devanagari rendering with generous whitespace and subtle 1px borders (`rgba(200,164,93,0.18)`).
2. **Zero Ads & Calm UX:**
   - Zero ad slots, zero pop-up spam, zero manipulative guilt-trip copy.
   - Never render upsell modals when a crisis/self-harm state is active.
3. **Brand Single Source:** Always pull brand name, support email, and logo URL from `@rks/shared` (`BRAND_CONFIG`).
4. **Capacitor 9 Mobile Readiness:**
   - Respect `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` / left / right on all fixed headers, footers, and modals.
   - Keep touch targets `>= 44x44px`.
5. **Localization:** Never hardcode user-facing copy in English-only components when a key belongs in the i18n dictionary. Support `en-US` vs `en-GB` spelling variants cleanly.
6. **Mandatory Safety UI:**
   - Every AI chat reply includes an in-app **Flag/Report** action.
   - Show AI disclosure banner at chat start and every 3 hours (NY AI Companion law).
