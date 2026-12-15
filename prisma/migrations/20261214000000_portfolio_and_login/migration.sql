-- Keep existing projects and reviews private until an owner has checked their media.
ALTER TABLE "Work" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "slug" TEXT;
CREATE UNIQUE INDEX "Work_slug_key" ON "Work"("slug");
CREATE TABLE "AdminLogin" (
    "email" TEXT PRIMARY KEY,
    "digest" TEXT NOT NULL,
    "requestedAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "sessionHash" TEXT UNIQUE,
    "sessionUntil" TIMESTAMP(3)
);
CREATE TABLE "SubmissionLimit" (
    "key" TEXT PRIMARY KEY,
    "count" INTEGER NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);
