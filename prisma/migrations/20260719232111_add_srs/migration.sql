-- AlterTable
ALTER TABLE "Memorization" ADD COLUMN "nextReviewAt" DATETIME;

-- CreateIndex
CREATE INDEX "Memorization_userId_nextReviewAt_idx" ON "Memorization"("userId", "nextReviewAt");
