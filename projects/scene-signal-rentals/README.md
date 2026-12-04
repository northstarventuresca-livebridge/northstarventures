# Scene & Signal — event lighting rentals

Provisional brand for the former LBR Event Rental concept. Cloudflare Worker: scene-signal-rentals-preview; D1: scene-signal-rentals-preview. Preview only, no real bookings or charges. Use fictitious customer data.

## Preview
https://scene-signal-rentals-preview.northstarventures-ca.workers.dev/

## Source and verification
- worker.js: self-contained HTML/CSS/JS and Workers API
- schema.sql: D1 records and atomic overlapping-date equipment approval guard
- test.mjs: isolated Node SQLite test; run `node projects/scene-signal-rentals/test.mjs` (Node with node:sqlite support)
- Worker binding DB points to the isolated preview D1. ADMIN_EMAIL and ADMIN_SETUP are configured in Cloudflare; setup code must remain a secret. First admin registration is limited to the designated email and code. No auto admin promotion.
- Deployment is API-managed; source committed to this project folder. No CI deployment has been configured.
- Stock starts at zero intentionally. Test requests can be created; test approval requires sufficient shared stock. Pricing is a draft based on the supplied promotional graphics.

## Before public launch
Approve brand/domain, verify real inventory by fixture type, confirm package pricing and extra charges, obtain actual photos, finalize business identity/contact details, payment provider, taxes, deposits, pickup/delivery, cancellation/refund, safety and damage policies, privacy policy, electronic agreements and review under Alberta law. Configure transactional email, email verification/password reset and abuse protection, complete production security and end-to-end payment tests. Do not repurpose preview accounts/bookings as real customers.
