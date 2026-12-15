-- Project photos appear by default. An exclusion only affects the gallery.
CREATE TABLE "GalleryExclusion" (
    "workId" INTEGER NOT NULL REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "src" TEXT NOT NULL,
    PRIMARY KEY ("workId", "src")
);
