# UXOrbit AI

Autonomous digital experience intelligence — independent grant-stage prototype by Samer Tallauze.

**Live prototype:** https://uxorbit-ai.vercel.app/

## What works today

- Responsive landing page and interactive local HTML audit.
- Transparent rule checks for accessibility signals, UX/CX structure, SEO metadata and wallet-related language.
- Prioritized findings, heuristic pass rates, browser-local history and Markdown export.
- Hypothetical CREDIT budget allocation (no transactions, inference or spend).

No AI model, remote crawling, wallet access, actual onchain analysis, authentication or production database is connected. The user must own or be authorized to review the supplied markup. This is not a WCAG certification or security audit.

## Run locally

Open index.html directly in a browser, or use Python 3:

    python -m http.server 8000

Visit http://localhost:8000. Click Load sample and Run local audit. Verify findings and export. Try a compliant HTML sample, no categories selected, clear history, and adjust the budget. No package installation is needed.

## Deploy

Import this repository into Vercel as Other/static. No build command or environment variables are needed for the current prototype. Use the included vercel.json security headers. For the existing project, connect this repository under Settings > Git.

## Orbio integration plan

Reference: https://www.orbio.so/developers/quickstart

Phase 1: verify the current Orbio API contract and model pricing. Use the official SDK or documented API from an authenticated backend with a server-side ORBIO_API_KEY. Never expose credentials in front-end code.
Phase 2: implement authorized evidence capture, content sanitization, prompt-injection defenses and structured agent results. Add authentication, per-user authorization, rate limiting, private data controls and cost quotas.
Phase 3: reserve a per-run budget in an atomic server-side ledger, enforce provider maximum-cost capabilities where supported, reconcile actual usage, and stop if the budget cannot be guaranteed. Keep wallet purchases and CREDIT activation behind explicit approval; do not implement autonomous spend until controls are reviewed.
Phase 4: run pilot studies and measure completion rates, usefulness of recommendations, false positives, inference costs, and time to resolution.

The planner is illustrative; it is not a price quote or connected balance. The proposed initial Web3 research target is Ethereum; the primary CREDIT network will be verified against official documentation during integration.

## Grant scope

Proposed 90-day roadmap, pending approval: discovery and integration; agent MVP; pilot and evaluation. No grant has been awarded or claimed. No affiliation with or endorsement by Orbio.

Founder portfolio: https://samertall.com/
