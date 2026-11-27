# ORBIT — Codex implementation brief

## Mission
Build a working, responsive Next.js application for strategic operational readiness management at a new nuclear power plant. ORBIT is a planning and assurance tool, not a plant control system, safety assessment tool, or authority to operate. Use synthetic demonstration data only. Never infer regulatory approval or operational readiness from a progress percentage.

## Instructions to Codex
Inspect the existing repository, package manager and conventions before changing files. If empty, scaffold Next.js App Router with TypeScript, Tailwind CSS and shadcn/ui. Use current compatible stable versions; commit the lockfile. Implement the application, not merely a plan or mockup. Work in vertical slices, run lint, typecheck, tests and production build after each major slice, and document unresolved issues. Do not overwrite unrelated files. Provide README setup, environment example, migrations and seed command. No external services required for local demo.

## Stack
- Next.js App Router, TypeScript strict, React, Tailwind, shadcn/ui, Lucide icons.
- Prisma with SQLite for local demo; document PostgreSQL migration for production. Use server-side validation with Zod, TanStack Table, Recharts, React Hook Form, date-fns.
- Build the wall map with CSS grid/SVG dependency overlay and accessible HTML controls; use virtualization if necessary. Avoid paid Gantt dependencies.
- Vitest for domain logic, Playwright for critical workflows. Use server actions or route handlers with explicit authorization and transactional writes.

## Information architecture
Routes: `/requirements`, `/requirements/[id]`, `/dashboard`, `/roadmap`, `/work/[id]`, `/actions`, `/actions/[id]`, `/assessments`, `/risks`, `/evidence`, `/organisation`, `/reports`, `/settings`. Persistent sidebar, project selector, global search, notification inbox, breadcrumbs and contextual filters. Deep links preserve filters. Desktop-first, responsive and keyboard accessible.

## Roadmap configuration and provenance
Provide editable roadmap templates, phases, workstreams, milestones and baseline versions. Do not invent or claim to reproduce official WANO Roadmap to Operational Readiness content. The project must import its authorized edition and map each relevant item to source reference, edition, section, applicability and local interpretation. Seed an explicitly labelled illustrative framework: mobilisation, capability development, commissioning interface, readiness demonstration, transition to operations, early operations. These are local demo phases, not official WANO stages. Assessment windows are configurable, not assumed WANO requirements. Include a source register and review/approval workflow for template changes.

## Dashboard
Show readiness by workstream, baseline versus forecast, critical milestone exceptions, evidence acceptance, overdue actions by priority, upcoming external visits, top threats/opportunities and recent changes. Provide filters for project, unit, phase, owner and reporting date. Each KPI links to its underlying records. Distinguish schedule progress, evidence acceptance and assurance decisions. Show data freshness and unknown/unassessed states. No aggregate score may imply permission to operate. Display trend history from dated snapshots; never fabricate historical trends.

## Digital wall map
Provide a full-screen, zoomable wall map with month/quarter/year scales, sticky time axis and workstream labels, today marker, baseline and forecast bars, milestone diamonds, assessment windows, dependency links and collapsible hierarchical rows. Workstream swimlanes include organisation/staffing, training/qualification, procedures, management systems, maintenance/work management, commissioning interfaces, emergency preparedness, operational programmes, supply chain and assurance (illustrative). Click any bar to open a detail drawer; expand to WBS levels and navigate to full record. Show planned/forecast/actual dates, accountable owner, RAG with text/icon, percent complete, blockers, linked actions, evidence and milestones. Add filters, search, fit-to-window, print-friendly landscape view and CSV export. Date edits require validation and audit; baseline changes require approval. Dependency cycles prohibited; show conflicts rather than silently moving dates. Provide table alternative for accessibility.

## WBS and deliverables
Hierarchy: project/unit > workstream > programme > work package > activity > deliverable (configurable depth). Stable WBS codes, parent references, sequence, description, acceptance criteria, baseline/forecast/actual start and finish, weight, owner, status, progress, dependencies and source mappings. Prevent parent cycles. Parent progress derives from weighted leaf progress, with equal weighting only if explicitly configured; unknown values remain visible. Milestones are zero-duration records. Separate manual progress from accepted evidence. Do not double count parent/child work.

## Action management
Lifecycle: Draft > Submitted > Triaged > Assigned > In progress > Awaiting verification > Closed; also Rejected, Deferred and Reopened with reason. Raise from any activity, assessment, risk or standalone. Capture unique ID, title, description, source, category, priority P1–P4, rationale, accountable owner, assignee, verifier, due date, original due date, proposed disposition, evidence, comments, timestamps and history. Route by configurable team/role rules with manual override and escalation. Require triage before assignment; require completion evidence and independent authorized verification before closure for designated priorities/categories. Reject closure with reason; reopen retains history. Due-date extensions require reason and approval. Deferred items remain visible and retain original due date. Rank overdue open actions by priority then days overdue then due date; use project timezone and calendar dates. Show ageing buckets, filters, bulk assignment (authorized only), reminders as in-app notifications and CSV export. No automatic closure. Safety-significant matters must follow approved site processes; this app does not replace them.

## Assessments and visits
Configurable event types: WANO support/review visit, peer review, internal readiness review, independent assurance, regulator engagement, other. These are examples, not prescribed stages. Track planned/confirmed dates, scope, coordinator, prerequisites, agenda, evidence pack, findings and linked actions. Show countdown and readiness checklist. Distinguish planned, completed, report received and follow-up. Never equate a completed visit with endorsement. Gate records have criteria, evidence, decision authority, decision date, outcome (not assessed / pending / accepted / conditional / not accepted), conditions and rationale. Decisions are manual, authorized and audited.

## Risks and opportunities
Register with type, cause/event/consequence, owner, likelihood, impact, configurable matrix, proximity, response, residual rating, review date, status and linked WBS/actions. Show top threats and opportunities separately. Require rationale for rating changes. Do not use this register as a substitute for nuclear safety or regulatory processes.

## Evidence and RACI
Evidence metadata: reference, title, revision, source link, classification, submitter, reviewer, acceptance criteria, review status, decision and timestamps. Demo stores metadata only, no sensitive documents. RACI assignments by work item and role; flag missing accountable owner and multiple accountable owners. Distinguish accountable, responsible, consulted and informed. Provide team and role directory.

## Data model
Implement Project, Unit, User, Team, Membership, Role, RoadmapTemplate, SourceReference, Phase, Workstream, WorkItem, Dependency, Baseline, BaselineItem, Milestone, Assessment, Finding, Gate, GateCriterion, GateDecision, Action, ActionTransition, ActionComment, RiskOpportunity, Evidence, EvidenceLink, RaciAssignment, Notification, AuditEvent and Snapshot. Use foreign keys, unique project-scoped codes, indexes on status/owner/due date, UTC timestamps and date-only planning fields. Use explicit join tables for links; enforce project boundaries. Add optimistic concurrency or version checks for edits. Archive rather than hard-delete records with history.

## Security and governance
Local demo may use clearly labelled seeded persona switching, disabled outside development. Production must use approved identity provider, MFA/SSO, server-enforced RBAC and project-scoped authorization. Roles: viewer, contributor, workstream lead, action coordinator, independent verifier, readiness manager, administrator. Deny by default; test cross-project access. Audit actor, timestamp, entity, previous/new values and reason; append-only at application layer, document production tamper-resistant storage. Validate all input, escape exports against spreadsheet formula injection, protect secrets, use no real plant data, no OT connectivity and no public deployment by default. Document backup/restore, retention, accessibility and security review requirements before real use.

## Visual design
Professional industrial command centre: deep navy sidebar, off-white canvas, restrained teal accents, amber/red exceptions with text and icons. Dense but readable, tabular numerals, clear hierarchy, subtle borders. Dashboard top row four KPI cards; main wall-map preview and priority action panel; lower readiness-by-workstream, upcoming assessments and risks. Full wall-map route prioritises timeline width. Use shadcn Sheet, Dialog, Tabs, Badge, DropdownMenu, Tooltip, Command and Table. No decorative gradients or fake live data. WCAG AA contrast, focus indicators and reduced motion.

## Demo data
Seed one fictional plant, two units, ten workstreams, at least 60 nested work items, 12 milestones, six assessment events, 25 actions spanning priorities/statuses, eight risks/opportunities, 20 evidence records and six personas. Dates relative to a configurable demo reporting date; include overdue, blocked, unknown and future cases. Label all demo data and all illustrative roadmap phases. Provide reset command.

## Delivery sequence
1. Scaffold, schema, migrations, seed, design system and navigation.
2. WBS CRUD, roadmap source mapping, baseline and interactive wall map.
3. Action workflow, authorization, audit, verification and overdue ranking.
4. Assessment/gate, risk, evidence and RACI workflows.
5. Dashboard derived metrics, reports, exports and notifications.
6. Accessibility, integration tests, security checks, documentation and production build.

## Acceptance tests
- Expand WBS, open activity, edit forecast, see wall map and dashboard update after reload.
- Reject dependency cycles, invalid date ranges and cross-project links.
- Raise action from finding, triage, assign, complete with evidence, verify and close; reject unauthorized/self verification where independence required; reopen with reason.
- Verify overdue sorting and timezone boundary, extension approval and retained original due date.
- Record assessment and gate decision; completion alone never accepts a gate.
- Verify baseline remains immutable after forecast edits; unknown progress remains distinguishable.
- Verify permissions on direct URLs and mutations, audit history, keyboard navigation, CSV safety and empty/error/loading states.
- Run all tests and production build; report commands, outcomes, limitations and next steps.

Start by inspecting the repository and writing a concise implementation plan, then implement the vertical slices without waiting for approval unless a destructive change or essential ambiguity arises.


## Owner’s Requirements Centre — mandatory integrated module
Build a digital controlled document suite and atomic requirements register, not merely an attachment library. Add sidebar navigation, global search integration and dashboard coverage metrics. Use a three-pane desktop layout: expandable document/section tree, searchable requirements list, and selected requirement detail with tabs for rationale, content, traceability, evidence and revision history. Support responsive single-pane navigation and deep links.

### Illustrative document suite
Seed the following editable documents with a purpose, scope, explanation of need, expected contents and at least three synthetic management-level requirements each. These are proposed local documents, not official WANO requirements or approved nuclear standards.

| Code | Document | Expected content |
|---|---|---|
| OR-001 | Operational Readiness Strategy | Objectives, scope, milestones, governance, assurance approach |
| OR-002 | Leadership and Nuclear Safety Culture | Leadership expectations, culture development and review arrangements |
| OR-003 | Organisation and Governance | Organisation structure, roles, accountability, decision rights |
| OR-004 | Staffing and Workforce Planning | Workforce plan, resourcing, succession, capability monitoring |
| OR-005 | Training and Qualification | Programme governance, competence records, review and acceptance |
| OR-006 | Integrated Management System | Process ownership, controlled policies, document governance |
| OR-007 | Operations Readiness | Programme scope, ownership, deliverables, assurance interfaces |
| OR-008 | Maintenance and Work Management | Programme governance, resource plans, deliverable acceptance |
| OR-009 | Engineering and Technical Support | Organisational capability, interfaces, programme ownership |
| OR-010 | Configuration and Information Management | Information ownership, revision control, records governance |
| OR-011 | Commissioning and Handover | Interface responsibilities, handover records and acceptance governance |
| OR-012 | Emergency Preparedness | Programme governance, responsibilities and assurance records |
| OR-013 | Radiation Protection | Programme ownership, competence and assurance arrangements |
| OR-014 | Chemistry and Environmental Management | Programme governance, responsibilities and compliance records |
| OR-015 | Security and Cybersecurity Governance | Policy ownership, authorised governance and assurance references only |
| OR-016 | Supply Chain and Materials Management | Procurement governance, supplier assurance and records |
| OR-017 | Licensing and Regulatory Interface | Obligations register, ownership, submission and decision tracking |
| OR-018 | Performance Improvement | Corrective action governance, learning and effectiveness reviews |
| OR-019 | Independent Oversight and Assurance | Independence, review programme, findings and reporting |
| OR-020 | External Reviews and WANO Interface | Visit planning, source mapping, findings and follow-up |
| OR-021 | Readiness Demonstration and Acceptance | Criteria governance, evidence acceptance, decision records |
| OR-022 | Transition to Routine Operations | Transition responsibilities, outstanding commitments and follow-up |

### Atomic requirement records
Stable ID (e.g. OR-005.02), parent section, title, normative statement, plain-language explanation of why needed, expected content/deliverables, applicability by unit and phase, source reference/edition/clause, source type, accountable owner, responsible team, target date, acceptance criteria, verification method, evidence links, linked WBS/milestones/gates/actions/findings/risks, document revision, author, reviewer, approver, effective date, review date. Keep document approval separate from fulfilment status (not assessed, gap identified, planned, in progress, submitted for review, accepted, not applicable with approved rationale). No automatic acceptance from task completion. Example synthetic requirement: owner shall establish a controlled training programme governance document; rationale: clarify accountability and demonstrate consistent programme oversight; expected content: scope, ownership, review arrangements and controlled records; acceptance: authorised reviewer accepts the document against approved local criteria. Do not invent technical safety criteria or regulatory obligations.

### Search and navigation
Implement server-side permission-filtered full-text search over IDs, titles, statements, rationale, expected contents, tags, source references and document sections. Use SQLite FTS5 where supported or a tested token search fallback; document PostgreSQL full-text migration. Rank exact ID first, then title, then body matches. Highlight safely escaped snippets, support multiword queries, filters by document, owner, applicability, status, source, revision and workstream, pagination, clear filters, empty states and keyboard navigation. Default to current approved revisions with explicit draft/historical search for authorised roles. Global command palette links to exact requirement and revision. Never leak restricted titles, snippets or counts. No external AI or indexing services required.

### Document control and traceability
Draft > review > approved > effective > superseded/withdrawn; immutable approved revisions, version comparison, change rationale, impact assessment, approval records and effective dates. Retain historical links to exact revisions; flag affected work items and evidence for human reassessment after changes. Allow structured Markdown editing with sanitised preview, controlled CSV/JSON import with validation and preview, document print/export with revision and status, and links to approved document repositories. Do not assume uploaded PDFs can be parsed reliably; any extracted text must be reviewed before approval. Use metadata-only references for restricted material. Provide traceability matrix with requirement-to-WBS-to-evidence-to-gate links and reverse navigation. Show unmapped requirements, missing owners, overdue fulfilment, unaccepted evidence and orphaned work. Separate coverage from readiness acceptance. Support approved not-applicable decisions with rationale. No AI-generated requirement becomes authoritative without review.

### Schema and delivery integration
Add RequirementDocument, DocumentRevision, RequirementSection, Requirement, RequirementRevision, RequirementApplicability, RequirementLink (explicit typed join tables), RequirementReview, RequirementDecision, RequirementChangeImpact and RequirementTag. Enforce project boundaries, revision integrity, authorisation, audit history and optimistic concurrency. Add requirements author, reviewer and approver permissions with configurable separation of duties. Implement this module immediately after WBS/roadmap foundation and before action workflow; integrate actions and evidence as those modules are built. Add dashboard tiles for approved requirement coverage, fulfilment status and overdue requirements; link each to filtered register. Seed all 22 documents and at least 66 atomic illustrative requirements, including draft, superseded, unmapped and accepted examples.

### Additional acceptance tests
- Search exact ID, rationale text and source reference; verify ranking, snippets, filters, pagination and restricted-record isolation.
- Navigate document tree to atomic requirement, inspect why needed and expected content, follow linked WBS and return via reverse link.
- Create draft revision, review, approve and make effective; preserve prior revision and flag impacted links without silently accepting evidence.
- Reject unauthorised approval, cross-project links and unsupported not-applicable decisions.
- Verify coverage and fulfilment metrics are distinct; completing linked work does not accept a requirement.
- Export a controlled document with revision, status and source references; test safe rendering and audit records.
