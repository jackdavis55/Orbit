UPDATE "Project"
SET "name" = 'ENW Xenergy'
WHERE "id" = 'merehaven' AND "demo" = true AND "name" = 'Merehaven Power Project';

UPDATE "RoadmapTemplate"
SET "title" = 'ENW Xenergy illustrative framework'
WHERE "projectId" = 'merehaven' AND "code" = 'RT-01' AND "title" = 'Merehaven illustrative framework';

UPDATE "SourceReference"
SET "title" = replace("title", 'Merehaven', 'ENW Xenergy')
WHERE "projectId" = 'merehaven' AND "code" = 'SRC-01' AND "title" LIKE 'Merehaven %';

UPDATE "WorkItem"
SET "description" = replace("description", 'the fictional Merehaven project.', 'the fictional ENW Xenergy project.')
WHERE "projectId" = 'merehaven' AND "description" LIKE 'Coordinate % for the fictional Merehaven project.';

UPDATE "RequirementDocument"
SET "scope" = 'Fictional ENW Xenergy programme, Units 1 and 2.'
WHERE "projectId" = 'merehaven' AND "scope" = 'Fictional Merehaven programme, Units 1 and 2.';
