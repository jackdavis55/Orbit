-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "reportingDate" TEXT NOT NULL,
    "demo" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "Unit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "Unit_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "persona" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "Team_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Membership" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "teamId" TEXT,
    CONSTRAINT "Membership_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Membership_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Membership_projectId_teamId_fkey" FOREIGN KEY ("projectId", "teamId") REFERENCES "Team" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RoadmapTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "changeReason" TEXT NOT NULL,
    "reviewerId" TEXT,
    "approverId" TEXT,
    CONSTRAINT "RoadmapTemplate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RoadmapTemplate_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RoadmapTemplate_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SourceReference" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "edition" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "applicability" TEXT NOT NULL,
    "interpretation" TEXT NOT NULL,
    "url" TEXT,
    CONSTRAINT "SourceReference_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Phase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "templateId" TEXT,
    CONSTRAINT "Phase_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Phase_projectId_templateId_fkey" FOREIGN KEY ("projectId", "templateId") REFERENCES "RoadmapTemplate" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Workstream" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    CONSTRAINT "Workstream_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WorkItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "criteria" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "unitId" TEXT,
    "phaseId" TEXT,
    "streamId" TEXT NOT NULL,
    "parentId" TEXT,
    "ownerId" TEXT,
    "sourceId" TEXT,
    "baselineStart" TEXT NOT NULL,
    "baselineFinish" TEXT NOT NULL,
    "forecastStart" TEXT NOT NULL,
    "forecastFinish" TEXT NOT NULL,
    "actualStart" TEXT,
    "actualFinish" TEXT,
    "weight" REAL,
    "progress" INTEGER,
    "status" TEXT NOT NULL,
    "blockers" TEXT NOT NULL,
    CONSTRAINT "WorkItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_projectId_unitId_fkey" FOREIGN KEY ("projectId", "unitId") REFERENCES "Unit" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_projectId_phaseId_fkey" FOREIGN KEY ("projectId", "phaseId") REFERENCES "Phase" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_projectId_streamId_fkey" FOREIGN KEY ("projectId", "streamId") REFERENCES "Workstream" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_projectId_parentId_fkey" FOREIGN KEY ("projectId", "parentId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkItem_projectId_sourceId_fkey" FOREIGN KEY ("projectId", "sourceId") REFERENCES "SourceReference" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Dependency" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "predecessorId" TEXT NOT NULL,
    "successorId" TEXT NOT NULL,
    CONSTRAINT "Dependency_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Dependency_projectId_predecessorId_fkey" FOREIGN KEY ("projectId", "predecessorId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Dependency_projectId_successorId_fkey" FOREIGN KEY ("projectId", "successorId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Baseline" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "approverId" TEXT,
    "approvedAt" DATETIME,
    CONSTRAINT "Baseline_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Baseline_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BaselineItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "baselineId" TEXT NOT NULL,
    "workId" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "finish" TEXT NOT NULL,
    CONSTRAINT "BaselineItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "BaselineItem_projectId_baselineId_fkey" FOREIGN KEY ("projectId", "baselineId") REFERENCES "Baseline" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "BaselineItem_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Milestone" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "workId" TEXT,
    "baselineDate" TEXT NOT NULL,
    "forecastDate" TEXT NOT NULL,
    "actualDate" TEXT,
    "ownerId" TEXT,
    "status" TEXT NOT NULL,
    CONSTRAINT "Milestone_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Milestone_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Milestone_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Assessment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "finish" TEXT NOT NULL,
    "confirmedStart" TEXT,
    "confirmedFinish" TEXT,
    "coordinatorId" TEXT,
    "scope" TEXT NOT NULL,
    "prerequisites" TEXT NOT NULL,
    "agenda" TEXT NOT NULL,
    "checklist" TEXT NOT NULL,
    "evidencePack" TEXT NOT NULL,
    CONSTRAINT "Assessment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Assessment_coordinatorId_fkey" FOREIGN KEY ("coordinatorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Finding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    CONSTRAINT "Finding_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Finding_projectId_assessmentId_fkey" FOREIGN KEY ("projectId", "assessmentId") REFERENCES "Assessment" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Gate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "assessmentId" TEXT,
    "authorityId" TEXT,
    "outcome" TEXT NOT NULL,
    CONSTRAINT "Gate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Gate_projectId_assessmentId_fkey" FOREIGN KEY ("projectId", "assessmentId") REFERENCES "Assessment" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Gate_authorityId_fkey" FOREIGN KEY ("authorityId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GateCriterion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "gateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "evidenceId" TEXT,
    CONSTRAINT "GateCriterion_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GateCriterion_projectId_gateId_fkey" FOREIGN KEY ("projectId", "gateId") REFERENCES "Gate" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GateCriterion_projectId_evidenceId_fkey" FOREIGN KEY ("projectId", "evidenceId") REFERENCES "Evidence" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GateDecision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "gateId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "decisionDate" TEXT NOT NULL,
    "conditions" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    CONSTRAINT "GateDecision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GateDecision_projectId_gateId_fkey" FOREIGN KEY ("projectId", "gateId") REFERENCES "Gate" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GateDecision_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Action" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "ownerId" TEXT,
    "assigneeId" TEXT,
    "verifierId" TEXT,
    "due" TEXT NOT NULL,
    "originalDue" TEXT NOT NULL,
    "proposedDue" TEXT,
    "extensionReason" TEXT,
    "disposition" TEXT,
    "status" TEXT NOT NULL,
    "workId" TEXT,
    "assessmentId" TEXT,
    "findingId" TEXT,
    "riskId" TEXT,
    CONSTRAINT "Action_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_verifierId_fkey" FOREIGN KEY ("verifierId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_projectId_assessmentId_fkey" FOREIGN KEY ("projectId", "assessmentId") REFERENCES "Assessment" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_projectId_findingId_fkey" FOREIGN KEY ("projectId", "findingId") REFERENCES "Finding" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Action_projectId_riskId_fkey" FOREIGN KEY ("projectId", "riskId") REFERENCES "RiskOpportunity" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ActionTransition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "actionId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "fromStatus" TEXT NOT NULL,
    "toStatus" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    CONSTRAINT "ActionTransition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ActionTransition_projectId_actionId_fkey" FOREIGN KEY ("projectId", "actionId") REFERENCES "Action" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ActionTransition_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ActionComment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "actionId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    CONSTRAINT "ActionComment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ActionComment_projectId_actionId_fkey" FOREIGN KEY ("projectId", "actionId") REFERENCES "Action" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ActionComment_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RiskOpportunity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "cause" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "consequence" TEXT NOT NULL,
    "ownerId" TEXT,
    "likelihood" INTEGER NOT NULL,
    "impact" INTEGER NOT NULL,
    "residual" INTEGER NOT NULL,
    "proximity" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "reviewDate" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "workId" TEXT,
    CONSTRAINT "RiskOpportunity_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RiskOpportunity_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RiskOpportunity_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Evidence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "revision" TEXT NOT NULL,
    "url" TEXT,
    "classification" TEXT NOT NULL,
    "submitterId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "criteria" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "decision" TEXT,
    "reviewedAt" DATETIME,
    CONSTRAINT "Evidence_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evidence_submitterId_fkey" FOREIGN KEY ("submitterId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evidence_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EvidenceLink" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "workId" TEXT,
    "actionId" TEXT,
    "assessmentId" TEXT,
    "gateId" TEXT,
    CONSTRAINT "EvidenceLink_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvidenceLink_projectId_evidenceId_fkey" FOREIGN KEY ("projectId", "evidenceId") REFERENCES "Evidence" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvidenceLink_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvidenceLink_projectId_actionId_fkey" FOREIGN KEY ("projectId", "actionId") REFERENCES "Action" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvidenceLink_projectId_assessmentId_fkey" FOREIGN KEY ("projectId", "assessmentId") REFERENCES "Assessment" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EvidenceLink_projectId_gateId_fkey" FOREIGN KEY ("projectId", "gateId") REFERENCES "Gate" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RaciAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "workId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    CONSTRAINT "RaciAssignment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RaciAssignment_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RaciAssignment_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RaciAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "userId" TEXT,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Notification_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "reason" TEXT NOT NULL,
    CONSTRAINT "AuditEvent_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AuditEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Snapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "metrics" JSONB NOT NULL,
    CONSTRAINT "Snapshot_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "expectedContents" TEXT NOT NULL,
    "repositoryUrl" TEXT,
    CONSTRAINT "RequirementDocument_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentRevision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "approverId" TEXT,
    "effectiveDate" TEXT,
    "reviewDate" TEXT,
    CONSTRAINT "DocumentRevision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DocumentRevision_projectId_documentId_fkey" FOREIGN KEY ("projectId", "documentId") REFERENCES "RequirementDocument" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DocumentRevision_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DocumentRevision_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DocumentRevision_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementSection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "parentId" TEXT,
    CONSTRAINT "RequirementSection_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementSection_projectId_documentId_fkey" FOREIGN KEY ("projectId", "documentId") REFERENCES "RequirementDocument" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementSection_projectId_parentId_fkey" FOREIGN KEY ("projectId", "parentId") REFERENCES "RequirementSection" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Requirement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "ownerId" TEXT,
    "teamId" TEXT,
    "streamId" TEXT,
    "targetDate" TEXT NOT NULL,
    "fulfilment" TEXT NOT NULL,
    "restricted" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Requirement_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Requirement_projectId_documentId_fkey" FOREIGN KEY ("projectId", "documentId") REFERENCES "RequirementDocument" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Requirement_projectId_sectionId_fkey" FOREIGN KEY ("projectId", "sectionId") REFERENCES "RequirementSection" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Requirement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Requirement_projectId_teamId_fkey" FOREIGN KEY ("projectId", "teamId") REFERENCES "Team" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Requirement_projectId_streamId_fkey" FOREIGN KEY ("projectId", "streamId") REFERENCES "Workstream" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementRevision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "documentRevisionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "statement" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "expectedContents" TEXT NOT NULL,
    "sourceId" TEXT,
    "clause" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "criteria" TEXT NOT NULL,
    "verification" TEXT NOT NULL,
    CONSTRAINT "RequirementRevision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementRevision_projectId_requirementId_fkey" FOREIGN KEY ("projectId", "requirementId") REFERENCES "Requirement" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementRevision_projectId_documentRevisionId_fkey" FOREIGN KEY ("projectId", "documentRevisionId") REFERENCES "DocumentRevision" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementRevision_projectId_sourceId_fkey" FOREIGN KEY ("projectId", "sourceId") REFERENCES "SourceReference" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementApplicability" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "unitId" TEXT,
    "phaseId" TEXT,
    CONSTRAINT "RequirementApplicability_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementApplicability_projectId_requirementId_fkey" FOREIGN KEY ("projectId", "requirementId") REFERENCES "Requirement" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementApplicability_projectId_unitId_fkey" FOREIGN KEY ("projectId", "unitId") REFERENCES "Unit" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementApplicability_projectId_phaseId_fkey" FOREIGN KEY ("projectId", "phaseId") REFERENCES "Phase" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementLink" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "workId" TEXT,
    "milestoneId" TEXT,
    "gateId" TEXT,
    "actionId" TEXT,
    "findingId" TEXT,
    "riskId" TEXT,
    "evidenceId" TEXT,
    CONSTRAINT "RequirementLink_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_revisionId_fkey" FOREIGN KEY ("projectId", "revisionId") REFERENCES "RequirementRevision" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_workId_fkey" FOREIGN KEY ("projectId", "workId") REFERENCES "WorkItem" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_milestoneId_fkey" FOREIGN KEY ("projectId", "milestoneId") REFERENCES "Milestone" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_gateId_fkey" FOREIGN KEY ("projectId", "gateId") REFERENCES "Gate" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_actionId_fkey" FOREIGN KEY ("projectId", "actionId") REFERENCES "Action" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_findingId_fkey" FOREIGN KEY ("projectId", "findingId") REFERENCES "Finding" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_riskId_fkey" FOREIGN KEY ("projectId", "riskId") REFERENCES "RiskOpportunity" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementLink_projectId_evidenceId_fkey" FOREIGN KEY ("projectId", "evidenceId") REFERENCES "Evidence" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    CONSTRAINT "RequirementReview_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementReview_projectId_revisionId_fkey" FOREIGN KEY ("projectId", "revisionId") REFERENCES "DocumentRevision" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementReview_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementDecision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    CONSTRAINT "RequirementDecision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementDecision_projectId_revisionId_fkey" FOREIGN KEY ("projectId", "revisionId") REFERENCES "RequirementRevision" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementDecision_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementChangeImpact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "revisionId" TEXT NOT NULL,
    "linkId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    CONSTRAINT "RequirementChangeImpact_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementChangeImpact_projectId_revisionId_fkey" FOREIGN KEY ("projectId", "revisionId") REFERENCES "DocumentRevision" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementChangeImpact_projectId_linkId_fkey" FOREIGN KEY ("projectId", "linkId") REFERENCES "RequirementLink" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RequirementTag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    CONSTRAINT "RequirementTag_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequirementTag_projectId_requirementId_fkey" FOREIGN KEY ("projectId", "requirementId") REFERENCES "Requirement" ("projectId", "id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_code_key" ON "Project"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_projectId_id_key" ON "Unit"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_projectId_code_key" ON "Unit"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_persona_key" ON "User"("persona");

-- CreateIndex
CREATE UNIQUE INDEX "Team_projectId_id_key" ON "Team"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Team_projectId_code_key" ON "Team"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Role_key_key" ON "Role"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Membership_projectId_id_key" ON "Membership"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Membership_projectId_userId_key" ON "Membership"("projectId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "RoadmapTemplate_projectId_id_key" ON "RoadmapTemplate"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RoadmapTemplate_projectId_code_key" ON "RoadmapTemplate"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "SourceReference_projectId_id_key" ON "SourceReference"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "SourceReference_projectId_code_key" ON "SourceReference"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Phase_projectId_id_key" ON "Phase"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Phase_projectId_code_key" ON "Phase"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Workstream_projectId_id_key" ON "Workstream"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Workstream_projectId_code_key" ON "Workstream"("projectId", "code");

-- CreateIndex
CREATE INDEX "WorkItem_projectId_ownerId_status_idx" ON "WorkItem"("projectId", "ownerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "WorkItem_projectId_id_key" ON "WorkItem"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "WorkItem_projectId_code_key" ON "WorkItem"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Dependency_projectId_id_key" ON "Dependency"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Dependency_projectId_predecessorId_successorId_key" ON "Dependency"("projectId", "predecessorId", "successorId");

-- CreateIndex
CREATE UNIQUE INDEX "Baseline_projectId_id_key" ON "Baseline"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Baseline_projectId_code_key" ON "Baseline"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "BaselineItem_projectId_id_key" ON "BaselineItem"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Milestone_projectId_id_key" ON "Milestone"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Milestone_projectId_code_key" ON "Milestone"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Assessment_projectId_id_key" ON "Assessment"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Assessment_projectId_code_key" ON "Assessment"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Finding_projectId_id_key" ON "Finding"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Finding_projectId_code_key" ON "Finding"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Gate_projectId_id_key" ON "Gate"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Gate_projectId_code_key" ON "Gate"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "GateCriterion_projectId_id_key" ON "GateCriterion"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "GateDecision_projectId_id_key" ON "GateDecision"("projectId", "id");

-- CreateIndex
CREATE INDEX "Action_projectId_status_due_idx" ON "Action"("projectId", "status", "due");

-- CreateIndex
CREATE UNIQUE INDEX "Action_projectId_id_key" ON "Action"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Action_projectId_code_key" ON "Action"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "ActionTransition_projectId_id_key" ON "ActionTransition"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "ActionComment_projectId_id_key" ON "ActionComment"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RiskOpportunity_projectId_id_key" ON "RiskOpportunity"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RiskOpportunity_projectId_code_key" ON "RiskOpportunity"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Evidence_projectId_id_key" ON "Evidence"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Evidence_projectId_code_key" ON "Evidence"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceLink_projectId_id_key" ON "EvidenceLink"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RaciAssignment_projectId_id_key" ON "RaciAssignment"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_projectId_id_key" ON "Notification"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "AuditEvent_projectId_id_key" ON "AuditEvent"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Snapshot_projectId_id_key" ON "Snapshot"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementDocument_projectId_id_key" ON "RequirementDocument"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementDocument_projectId_code_key" ON "RequirementDocument"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentRevision_projectId_id_key" ON "DocumentRevision"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentRevision_projectId_documentId_number_key" ON "DocumentRevision"("projectId", "documentId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementSection_projectId_id_key" ON "RequirementSection"("projectId", "id");

-- CreateIndex
CREATE INDEX "Requirement_projectId_fulfilment_targetDate_idx" ON "Requirement"("projectId", "fulfilment", "targetDate");

-- CreateIndex
CREATE UNIQUE INDEX "Requirement_projectId_id_key" ON "Requirement"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Requirement_projectId_code_key" ON "Requirement"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementRevision_projectId_id_key" ON "RequirementRevision"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementRevision_projectId_requirementId_documentRevisionId_key" ON "RequirementRevision"("projectId", "requirementId", "documentRevisionId");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementApplicability_projectId_id_key" ON "RequirementApplicability"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementLink_projectId_id_key" ON "RequirementLink"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementReview_projectId_id_key" ON "RequirementReview"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementDecision_projectId_id_key" ON "RequirementDecision"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementChangeImpact_projectId_id_key" ON "RequirementChangeImpact"("projectId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "RequirementTag_projectId_id_key" ON "RequirementTag"("projectId", "id");

