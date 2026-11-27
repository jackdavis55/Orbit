# R2OR

R2OR is a local operational readiness planning and assurance workspace for the ENW Xenergy demonstration project. The roadmap and owner’s requirements are illustrative local governance records. Decisions within ORBIT concern programme assurance. Operating authorisation follows approved site processes.

## Local setup

Use Node.js 24 LTS and npm. The SQLite adapter uses a native dependency. If your npm version enforces install script approvals, the package manifest permits the pinned SQLite package to build.

```sh
npm ci
cp .env.example .env
npm run db:setup
npm run dev
```

Open http://localhost:3000/dashboard. Use **Settings → Demo persona** to exercise the seven synthetic project roles. The demo defaults to Eleanor Shaw, the readiness manager. Set `ORBIT_DEMO_DATE` before seeding to change the reference date. Dates across the demo are relative to that reference. The default database is `prisma/orbit.db`.

`npm run db:seed` adds the fictional project if it is absent. `npm run db:reset` erases the database configured by `DATABASE_URL`, reapplies migrations and seeds it again. Use that command only with a disposable demonstration database.

## Working with the demonstration

- Open **Roadmap**, expand a workstream and its WBS levels, and select a forecast bar to inspect dates and follow the work record. Forecast edits and new baseline approvals are recorded independently. Settings contains the source register and baseline versions.
- Open **Owner’s requirements** or press Ctrl+K / Command+K to search. Inspect rationale, traceability, evidence and the revision history. To test a document change, author as a contributor, review as an independent verifier, and approve and make effective as the readiness manager. Draft CSV and JSON imports validate data and show a preview before saving.
- Raise an action from its source or directly in the register. Actions move through triage and assignment before work begins. The evidence register records independent review decisions. Designated action closures require an independent verifier.
- Assessments record visit status, findings and gate decisions independently. Use the evidence and organisation registers to review metadata and accountability. Reports provides CSV exports and dated snapshots. A trend only appears after snapshots are captured.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

The Playwright harness starts a loopback-only server on port 4313 and seeds a temporary database. The production build disables development persona switching. Hosted read-only guest access is available through the explicit Vercel demo option below.

## Vercel deployment

For a link-only demonstration, set `ORBIT_HOSTED_DEMO=1` under **Settings → Environment Variables** for **Preview**. Use Node.js 24 and the default Next.js build command (`npm run build`). Deploy the updated code as a preview. The build creates a separate database from synthetic seed data, bundles it and opens it read-only. Guests can browse with the Viewer role. Persona switching and changes remain available in local development.

Keep Vercel Deployment Protection enabled and use **Deployments → Share → Anyone with the link**. Share the resulting Vercel URL, including its access query parameter. Anyone who receives the full URL can use it. Vercel supports one shareable link per Hobby account. [Vercel Sharable Links](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/sharable-links)

Without the hosted-demo flag, hosted builds continue to require configured sign-in. A hosted editing workspace needs an approved identity provider linked to project memberships and a durable database.

## Data and production preparation

- **SQLite and backup.** Pause writes and use SQLite’s backup command, for example `sqlite3 prisma/orbit.db ".backup orbit-backup.db"`. To restore, stop the app, preserve the existing database and WAL for investigation, and restore the backup to a fresh database path. Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check`, apply pending migrations and verify representative records and links before switching the application to the restored copy.
- **PostgreSQL.** Use a PostgreSQL Prisma datasource and the PostgreSQL driver adapter. Generate a separate PostgreSQL migration history. Exercise an ETL migration using synthetic records and validate IDs, relationship counts, date-only values, timestamps and foreign keys. For search, migrate the permission-filtered token strategy to weighted `tsvector` columns and a GIN index. Keep exact ID ranking ahead of text matches and apply membership and visibility filters before returning hits or counts.
- **Identity and authorisation.** Integrate the approved identity provider with MFA and SSO. Resolve a verified identity to memberships and test server-side denies for each role and project. Replace local demo assumption and cookie switches with signed server sessions and reviewed permission management.
- **Audit and retention.** Application writes append audit events transactionally. Before real use, agree record and audit retention with the owner, define access and disclosure rules, and use a tamper-resistant audit destination with monitored exports and restore drills.
- **Review before real use.** Complete an independent security and accessibility review, including WCAG AA contrast, screen reader use, keyboard workflows, zoom and responsive behaviour. Establish recovery objectives and rehearse restore and failover. Site-approved readiness, safety, licensing and operating processes retain their respective authority.
