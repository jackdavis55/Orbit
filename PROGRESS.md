# R2OR development progress

ORBIT.md remains the master specification. The workspace started with the specification as its only file. The application brand is R2OR and its demonstration project is ENW Xenergy.

## Implemented

- Next.js App Router, strict TypeScript, Tailwind and Radix-based UI primitives. Prisma migration history, SQLite persistence, a lockfile and local setup, seed and reset scripts.
- Project-scoped development personas and server-side role checks. Transactional version checks, audit events, composite project foreign keys and SQLite audit protection.
- Dashboard, roadmap wall map, WBS records, dependency validation, source metadata, illustrative templates and baseline versions.
- Controlled document suite with 22 documents and 66 atomic requirements, permission-filtered server token search, exact revision links, draft import and preview, revision review and approval, impact records and traceability exports.
- Action intake and routing, triage, bulk assignment, independent evidence verification, comments, extensions, overdue ordering and in-app reminders.
- Assessments, findings and independent gate decisions. Risk and opportunity register, evidence metadata and decisions, RACI and programme reports.

## Remaining work against ORBIT.md

- Approved production identity integration, PostgreSQL implementation, independently reviewed accessibility and security, and externally tamper-resistant audit storage. The production build denies demo persona access.
- Authorised external roadmap editions can be registered as source metadata. A source package importer and richer editable applicability and requirements metadata workflows remain follow-up work.
- The control centre uses a keyboard-opened server search form. Live command-palette suggestions, a dedicated controlled-document print view and full browser accessibility acceptance are outstanding.
- Assessment checklists are stored as text. Configurable assessment event types, interactive checklist completion and gate-criterion administration are limited. The roadmap uses roughly calendar-sized intervals and has no row virtualisation.
- The supplied folder has no Git repository. The lockfile is present in the workspace.

## Verified

- Lint and strict type checking passed. Vitest passed 8 tests and Playwright passed 9 browser workflows.
- The production build passed. All four migrations applied to a fresh disposable SQLite database and the seed completed.
- Applied the ENW Xenergy rename migration to the workspace database and verified the stored project name. The browser suite verified both the project name and the R2OR title.
- Prisma withheld the destructive reset command pending explicit consent. No reset ran.

## Dashboard start-up measures

Added project-wide time to start-up and OR Pace cards linked to the `MS-START-UP` roadmap milestone. Positive pace means ahead of baseline. Applied the fifth migration to the local database and verified the demo values of 4 years 3 months and +8 months. Type checking, lint, 11 unit tests and the dashboard browser workflow passed.

## Vercel link-only demonstration

Added opt-in `ORBIT_HOSTED_DEMO=1` support. Build preparation generates a fresh synthetic SQLite snapshot and traces it into Vercel's server output. Runtime opens that snapshot read-only, ignores persona and project cookies, and grants only the seeded Viewer role. Production access stays closed when the flag is absent. Production build and loopback smoke checks passed for both flag values, including direct routes, restricted requirement isolation, exports and traced snapshot inclusion. The Vercel project still needs the Preview environment variable and a Vercel shareable link.
