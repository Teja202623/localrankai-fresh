-- CreateTable
CREATE TABLE "keywords" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "keyword" TEXT NOT NULL,
    "searchVolume" INTEGER,
    "difficulty" REAL,
    "intent" TEXT,
    "currentRank" INTEGER,
    "currentUrl" TEXT,
    "trafficsEstimate" REAL,
    "rankHistory" TEXT,
    "trackingStarted" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastChecked" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "keywords_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ranking_history" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalKeywords" INTEGER NOT NULL,
    "top10Count" INTEGER NOT NULL DEFAULT 0,
    "top20Count" INTEGER NOT NULL DEFAULT 0,
    "top50Count" INTEGER NOT NULL DEFAULT 0,
    "top100Count" INTEGER NOT NULL DEFAULT 0,
    "avgRank" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ranking_history_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "geo_grids" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "radius" INTEGER,
    "gridHealth" REAL NOT NULL,
    "coverage" REAL,
    "competitorsCount" INTEGER,
    "marketShare" REAL,
    "localRankings" TEXT,
    "competitorData" TEXT,
    "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "geo_grids_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "competitor_rankings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prospectId" TEXT NOT NULL,
    "competitorName" TEXT NOT NULL,
    "competitorUrl" TEXT NOT NULL,
    "keywordComparison" TEXT,
    "winningKeywords" TEXT,
    "losingKeywords" TEXT,
    "avgRankDiff" REAL,
    "commonKeywords" INTEGER,
    "lastAnalyzed" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "competitor_rankings_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "keywords_prospectId_idx" ON "keywords"("prospectId");

-- CreateIndex
CREATE INDEX "keywords_keyword_idx" ON "keywords"("keyword");

-- CreateIndex
CREATE INDEX "ranking_history_prospectId_idx" ON "ranking_history"("prospectId");

-- CreateIndex
CREATE INDEX "ranking_history_date_idx" ON "ranking_history"("date");

-- CreateIndex
CREATE INDEX "geo_grids_prospectId_idx" ON "geo_grids"("prospectId");

-- CreateIndex
CREATE INDEX "geo_grids_latitude_longitude_idx" ON "geo_grids"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "competitor_rankings_prospectId_idx" ON "competitor_rankings"("prospectId");

-- CreateIndex
CREATE INDEX "competitor_rankings_competitorName_idx" ON "competitor_rankings"("competitorName");
