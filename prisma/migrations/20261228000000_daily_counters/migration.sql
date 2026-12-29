CREATE TABLE IF NOT EXISTS "DailyCounter" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "payload" TEXT NOT NULL,
    PRIMARY KEY ("userId", "day", "scope"),
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
