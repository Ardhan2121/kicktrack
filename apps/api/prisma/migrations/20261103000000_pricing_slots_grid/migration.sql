-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "pricing_rules";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "pricing_slots" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fieldTypeId" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "startTime" TEXT NOT NULL,
    "pricePerSession" INTEGER NOT NULL,
    CONSTRAINT "pricing_slots_fieldTypeId_fkey" FOREIGN KEY ("fieldTypeId") REFERENCES "field_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "pricing_slots_fieldTypeId_idx" ON "pricing_slots"("fieldTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "pricing_slots_fieldTypeId_day_startTime_key" ON "pricing_slots"("fieldTypeId", "day", "startTime");

