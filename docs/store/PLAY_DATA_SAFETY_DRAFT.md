# Google Play Data Safety Draft — RKS Astro v3.0

- **Ads:** None (Zero-Ad platform; no AdMob / no advertising ID collection).
- **Data Collected & Purpose:**
  - Account info (Name, Email, Google/Apple UID) — App functionality, account management, anti-abuse (`device_id_hash`).
  - Birth profile (DOB, TOB, birth place, timezone) — Ephemeral chart calculation (`astronomy-engine`) & AI reflection context.
  - Chat messages & optional voice audio — Processed via **Google Gemini (`gemini-3.5-flash-lite`)**, **Sarvam Voice Agents**, and **ElevenAgents** solely to fulfill user requests.
  - Financial / Purchase history — Subscriptions & 1:1 Master Session invoicing (no bank statements, ITR, Demat, or raw Aadhaar ever collected).
- **Data Deletion:** In-app button + public URL `https://rksastro.ai/delete-account`.
- **Encryption:** TLS 1.3 in transit; AES-256-GCM field encryption for sensitive KYC/PAN records.
