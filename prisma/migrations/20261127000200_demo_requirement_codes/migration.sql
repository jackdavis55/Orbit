UPDATE "RequirementDocument"
SET "code" = 'OR-0' || substr("code", 4)
WHERE "projectId" = 'merehaven' AND "code" GLOB 'OR-[0-9][0-9]';

UPDATE "Requirement"
SET "code" = 'OR-0' || substr("code", 4)
WHERE "projectId" = 'merehaven' AND "code" GLOB 'OR-[0-9][0-9].[0-9][0-9]';
