INSERT INTO "Milestone" ("id", "updatedAt", "projectId", "code", "title", "baselineDate", "forecastDate", "status")
SELECT 'demo-start-up-' || p."id", CAST(unixepoch() AS INTEGER) * 1000, p."id", 'MS-START-UP',
       'Estimated start-up (planning milestone)', date(p."reportingDate", '+59 months', 'floor'),
       date(p."reportingDate", '+51 months', 'floor'), 'planned'
FROM "Project" p
WHERE p."id" = 'merehaven' AND p."demo" = true
  AND NOT EXISTS (SELECT 1 FROM "Milestone" m WHERE m."projectId" = p."id" AND m."code" = 'MS-START-UP');
