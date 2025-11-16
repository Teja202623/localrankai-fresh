-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "industry" TEXT,
    "employeeCount" INTEGER,
    "revenue" REAL,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "prospects" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "trade" TEXT,
    "website" TEXT,
    "companyId" TEXT NOT NULL,
    "primarySuburb" TEXT,
    "suburbs" TEXT,
    "googleRank" INTEGER,
    "reviewCount" INTEGER DEFAULT 0,
    "rating" REAL,
    "gridHealth" REAL,
    "criticalGaps" TEXT,
    "highPriority" TEXT,
    "defendingAreas" TEXT,
    "topCompetitor" TEXT,
    "competitorHealth" REAL,
    "revenueImpact" REAL,
    "localTrends" TEXT,
    "uniqueOpportunity" TEXT,
    "contentThemes" TEXT,
    "status" TEXT DEFAULT 'new',
    "salesStatus" TEXT DEFAULT 'new',
    "lastContactAt" DATETIME,
    "nextFollowUpAt" DATETIME,
    "emailsSentCount" INTEGER NOT NULL DEFAULT 0,
    "emailsOpenedCount" INTEGER NOT NULL DEFAULT 0,
    "emailsClickedCount" INTEGER NOT NULL DEFAULT 0,
    "emailsRepliedCount" INTEGER NOT NULL DEFAULT 0,
    "callsScheduledCount" INTEGER NOT NULL DEFAULT 0,
    "callsCompletedCount" INTEGER NOT NULL DEFAULT 0,
    "dealValue" REAL,
    "closeDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "prospects_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "companyId" TEXT NOT NULL,
    "monthlyFee" REAL,
    "annualValue" REAL,
    "contractStartDate" DATETIME,
    "contractEndDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "customers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "email_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "sendgridId" TEXT,
    "emailType" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT,
    "sentAt" DATETIME NOT NULL,
    "openedAt" DATETIME,
    "firstOpenedAt" DATETIME,
    "clickedAt" DATETIME,
    "clickCount" INTEGER NOT NULL DEFAULT 0,
    "repliedAt" DATETIME,
    "replyText" TEXT,
    "status" TEXT NOT NULL DEFAULT 'sent',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "email_activities_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "call_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "callType" TEXT NOT NULL,
    "duration" INTEGER,
    "notes" TEXT,
    "scheduledAt" DATETIME,
    "startedAt" DATETIME,
    "endedAt" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "outcome" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "call_activities_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "taskType" TEXT,
    "impact" TEXT DEFAULT 'medium',
    "effort" TEXT DEFAULT 'medium',
    "priority" TEXT DEFAULT 'medium',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "actionUrl" TEXT,
    "dueDate" DATETIME,
    "completedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "tasks_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "citation_audits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT,
    "summary" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "citations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT,
    "source" TEXT NOT NULL,
    "listingUrl" TEXT,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "phone" TEXT,
    "status" TEXT,
    "consistencyPct" REAL,
    "issues" TEXT,
    "duplicate" BOOLEAN NOT NULL DEFAULT false,
    "opportunityScore" REAL,
    "weights" TEXT,
    "rawJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT,
    "source" TEXT NOT NULL,
    "ratingAvg" REAL,
    "reviewCount" INTEGER,
    "reviews" TEXT,
    "fetchedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "insights" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "impact" TEXT,
    "evidenceRefs" TEXT,
    "sourceWindowStart" DATETIME,
    "sourceWindowEnd" DATETIME,
    "promptVersion" TEXT,
    "modelSeed" INTEGER,
    "versionHash" TEXT,
    "rawModelJson" TEXT,
    "urgency" TEXT,
    "monetaryImpact" REAL,
    "actionItems" TEXT,
    "successRate" REAL,
    "successTimeframe" TEXT,
    "psychologicalTrigger" TEXT,
    "primaryCTA" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "companies_name_key" ON "companies"("name");

-- CreateIndex
CREATE INDEX "companies_name_idx" ON "companies"("name");

-- CreateIndex
CREATE INDEX "prospects_email_idx" ON "prospects"("email");

-- CreateIndex
CREATE INDEX "prospects_companyId_idx" ON "prospects"("companyId");

-- CreateIndex
CREATE INDEX "prospects_status_idx" ON "prospects"("status");

-- CreateIndex
CREATE INDEX "prospects_salesStatus_idx" ON "prospects"("salesStatus");

-- CreateIndex
CREATE UNIQUE INDEX "customers_email_key" ON "customers"("email");

-- CreateIndex
CREATE INDEX "customers_email_idx" ON "customers"("email");

-- CreateIndex
CREATE INDEX "customers_companyId_idx" ON "customers"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "email_activities_sendgridId_key" ON "email_activities"("sendgridId");

-- CreateIndex
CREATE INDEX "email_activities_prospectId_idx" ON "email_activities"("prospectId");

-- CreateIndex
CREATE INDEX "email_activities_sendgridId_idx" ON "email_activities"("sendgridId");

-- CreateIndex
CREATE INDEX "email_activities_status_idx" ON "email_activities"("status");

-- CreateIndex
CREATE INDEX "call_activities_prospectId_idx" ON "call_activities"("prospectId");

-- CreateIndex
CREATE INDEX "call_activities_status_idx" ON "call_activities"("status");

-- CreateIndex
CREATE INDEX "tasks_prospectId_idx" ON "tasks"("prospectId");

-- CreateIndex
CREATE INDEX "tasks_status_idx" ON "tasks"("status");

-- CreateIndex
CREATE INDEX "citation_audits_tenantId_idx" ON "citation_audits"("tenantId");

-- CreateIndex
CREATE INDEX "citations_tenantId_idx" ON "citations"("tenantId");

-- CreateIndex
CREATE INDEX "citations_source_idx" ON "citations"("source");

-- CreateIndex
CREATE INDEX "reviews_tenantId_idx" ON "reviews"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_tenantId_source_key" ON "reviews"("tenantId", "source");

-- CreateIndex
CREATE INDEX "insights_tenantId_idx" ON "insights"("tenantId");
