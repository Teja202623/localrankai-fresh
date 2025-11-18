-- CreateTable
CREATE TABLE "suburb_populations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "suburbName" TEXT NOT NULL,
    "postcode" TEXT,
    "state" TEXT NOT NULL,
    "population" INTEGER NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'ABS_2021_CENSUS',
    "sourceYear" INTEGER NOT NULL DEFAULT 2021,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "industry_benchmarks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "industry" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "avgPopulationPerArea" REAL NOT NULL,
    "leadsPerCapita" REAL NOT NULL,
    "leadsPerCapitaDisplay" TEXT NOT NULL,
    "avgLeadValue" INTEGER NOT NULL,
    "competitorCaptureRate" REAL NOT NULL,
    "source" TEXT,
    "confidence" TEXT NOT NULL DEFAULT 'medium',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "suburb_populations_suburbName_idx" ON "suburb_populations"("suburbName");

-- CreateIndex
CREATE INDEX "suburb_populations_state_idx" ON "suburb_populations"("state");

-- CreateIndex
CREATE INDEX "suburb_populations_postcode_idx" ON "suburb_populations"("postcode");

-- CreateIndex
CREATE UNIQUE INDEX "suburb_populations_suburbName_state_key" ON "suburb_populations"("suburbName", "state");

-- CreateIndex
CREATE INDEX "industry_benchmarks_industry_idx" ON "industry_benchmarks"("industry");

-- CreateIndex
CREATE INDEX "industry_benchmarks_region_idx" ON "industry_benchmarks"("region");

-- CreateIndex
CREATE UNIQUE INDEX "industry_benchmarks_industry_region_key" ON "industry_benchmarks"("industry", "region");
