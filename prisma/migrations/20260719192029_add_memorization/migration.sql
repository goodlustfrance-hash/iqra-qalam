-- CreateTable
CREATE TABLE "Memorization" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "surahNumber" INTEGER NOT NULL,
    "ayahNumber" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'learning',
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "lastReviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Memorization_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Memorization_userId_idx" ON "Memorization"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Memorization_userId_surahNumber_ayahNumber_key" ON "Memorization"("userId", "surahNumber", "ayahNumber");
