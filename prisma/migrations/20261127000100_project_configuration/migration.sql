ALTER TABLE "Project" ADD COLUMN "actionRouting" JSONB;
ALTER TABLE "Project" ADD COLUMN "riskMatrix" JSONB;
ALTER TABLE "Action" ADD COLUMN "extensionRequesterId" TEXT;

CREATE TRIGGER "AuditEvent_no_update" BEFORE UPDATE ON "AuditEvent"
BEGIN
  SELECT RAISE(ABORT, 'Audit events are append-only');
END;
CREATE TRIGGER "AuditEvent_no_delete" BEFORE DELETE ON "AuditEvent"
BEGIN
  SELECT RAISE(ABORT, 'Audit events are append-only');
END;
