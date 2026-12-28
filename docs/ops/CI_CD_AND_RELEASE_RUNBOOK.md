# CI/CD & Release Runbook (v3.0)

- **CI Pipeline (`.github/workflows/ci.yml`):** Runs `typecheck`, `lint`, `test` (including Red-Team & eval tests), and `build` with `pnpm` caching.
- **Google Play Staged Rollout:** `1% → 5% → 20% → 50% → 100%`. Halt if Android Vitals exceed `1.09%` crash rate or `0.47%` ANR rate. Target `>= 25%` R8 DEX optimization before **15 Feb 2027**.
- **Apple 7-Day Phased Release:** `1% → 2% → 5% → 10% → 20% → 50% → 100%` (pause up to 30 days if needed). Build with **Xcode 27 / iOS 27 SDK** (SPM-only, SwiftUI entry) before **April 2027**.
