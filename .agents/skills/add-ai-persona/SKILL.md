---
name: add-ai-persona
description: "Add a grounded, non-clinical, non-fearful AI Astro or Clarity persona to RKS Astro v3.0"
---

# Add Grounded AI Persona

1. Define the persona in `db/seeds/dev_seed.sql` (and admin config) with:
   - Unique `slug`, calm `display_name`, `specialty`, `agent_mode` (`astro | clarity | hybrid`), `requires_kundli`.
   - `voice_provider_pref` (`sarvam` for Indian languages, `elevenlabs` for US/UK English).
   - `supported_languages` array.
2. Author `system_prompt` enforcing:
   - Strict `chart_jsonb` grounding (never invent planetary positions).
   - Zero fear-mongering (`dosha`/`grah kharab` scare tactics) and zero romantic/NSFW chat.
   - SEBI zero-stock/IPO/crypto/gold-timing rule.
   - Concise replies (`60–110` words / `~120` output tokens).
   - For `clarity` mode: 3-step *Gentle Empathy → Calm Reframe → 1 Small Action*.
3. Add a unit test verifying the persona passes SEBI and Crisis pre-filters cleanly.
