# MUBAH Meat Traceability

An interactive client-demonstration prototype for the proposed farm-to-consumer traceability platform in the Kampala Metropolitan Area. The user interface follows a deep teal, mint, warm cream and peach visual identity.

## Run locally

```sh
npm ci
npm run dev
npm test
npm run build
```

The Vite build produces a static site in `dist/`. No credentials, external service accounts or real customer records are required.

## Demo walkthrough

See [CLIENT-WALKTHROUGH.md](CLIENT-WALKTHROUGH.md) for a 12–15 minute client presentation.

1. Open **Prototype guide** and switch among the thirteen demonstration roles.
2. Register an animal or batch and tag it. All demo PINs are `1234`.
3. Record veterinary clearance, offer and sale, transport, intake, ante-mortem inspection, halal slaughter and post-mortem inspection.
4. Generate a QR label, dispatch it, record retailer receipt and verify sample label `L88213`.
5. In **Carcass & cuts**, inspect batch `MT-2001` and separately labelled cuts delivered to multiple butcheries. Verify `CUT2001-1-1`. Check the flagged sample `CUT2009-1-1`, issue a recall, then verify again.
6. Try USSD/SMS, offline event queue and sync, the event ledger, district reports and CSV exports.
7. Open **Field app** (or append `?field=1` to the prototype URL) for seven touch-friendly field roles, registered tag lookup, ready tasks, records and sync centre.

## Implemented prototype features

- Thirteen role selectors and role-specific action simulation.
- Register/tag individual animals and group batches, health treatments and withdrawal controls.
- Offers, dual-PIN sale confirmation, movement permits, intake matching and simulated payment release.
- Ante/post-mortem and halal gating, batch-to-carcass-to-cut genealogy and mass balance, per-cut QR labels, multiple retail destinations, partial sales and descendant recall warnings.
- Consumer verification, safety flags and recalls, USSD/SMS simulator, offline event queue, local persistence, audit fingerprints, reports and member directory.

## Production boundary

This is not a production food-safety, certification or financial platform. Every record is invented; no external service is connected. The fingerprint chain illustrates append-only behaviour but is not cryptographic security. A real implementation needs authenticated users, PostgreSQL, secure backend validation, cryptographic signing, mobile SQLite sync, server-side enforcement of carcass genealogy and stock controls, encrypted and tested backups, privacy review, approved telecom and payment agreements, U-LITS access, authorised inspections and halal certifier integration, physical printers/readers, cold-chain validation and pilot acceptance.

## Source layout

- `src/model.js` — event model, rules, seed and verification.
- `src/main.jsx` — React workspaces, channel simulation, forms and reporting.
- `src/style.css` — responsive theme and print styles.
- `src/field-app.jsx` and `src/field-app.css` — dedicated field-device workspace, role actions, tag/label lookup and offline queue.
- `src/model.test.js` — event transition, genealogy and validation regression tests.
- `src/entry.jsx` and `src/genealogy.jsx` — public landing, simulated login and carcass/cut workflows.
- `src/phase2.css` — Phase 2 responsive styling.

## Hosting

GitHub Pages uses a static build with relative asset paths. The Pages workflow runs the model tests before publishing from main. The demonstration is browser-local; do not enter real personal or financial information.

No distribution licence has been granted. All prototype data is fictional.
