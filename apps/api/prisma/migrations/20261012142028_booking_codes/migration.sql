/*
  Warnings:

  - Added the required column `code` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `receiptNumber` to the `transactions` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_bookings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "fieldTypeId" TEXT NOT NULL,
    "fieldUnitId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "totalPrice" INTEGER NOT NULL,
    "minimumDownPaymentPercent" INTEGER NOT NULL,
    "minimumDownPayment" INTEGER NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "bookings_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bookings_fieldTypeId_fkey" FOREIGN KEY ("fieldTypeId") REFERENCES "field_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bookings_fieldUnitId_fkey" FOREIGN KEY ("fieldUnitId") REFERENCES "field_units" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bookings_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_bookings" ("createdAt", "createdById", "customerId", "date", "fieldTypeId", "fieldUnitId", "id", "minimumDownPayment", "minimumDownPaymentPercent", "source", "status", "totalPrice", "updatedAt") SELECT "createdAt", "createdById", "customerId", "date", "fieldTypeId", "fieldUnitId", "id", "minimumDownPayment", "minimumDownPaymentPercent", "source", "status", "totalPrice", "updatedAt" FROM "bookings";
DROP TABLE "bookings";
ALTER TABLE "new_bookings" RENAME TO "bookings";
CREATE UNIQUE INDEX "bookings_code_key" ON "bookings"("code");
CREATE INDEX "bookings_customerId_idx" ON "bookings"("customerId");
CREATE INDEX "bookings_fieldUnitId_date_idx" ON "bookings"("fieldUnitId", "date");
CREATE INDEX "bookings_date_status_idx" ON "bookings"("date", "status");
CREATE TABLE "new_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "receiptNumber" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdById" TEXT NOT NULL,
    "verifiedById" TEXT,
    "verifiedAt" DATETIME,
    "voidedById" TEXT,
    "voidedAt" DATETIME,
    "voidReason" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "transactions_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "transactions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "transactions_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transactions_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_transactions" ("amount", "bookingId", "createdAt", "createdById", "id", "status", "type", "updatedAt", "verifiedAt", "verifiedById", "voidReason", "voidedAt", "voidedById") SELECT "amount", "bookingId", "createdAt", "createdById", "id", "status", "type", "updatedAt", "verifiedAt", "verifiedById", "voidReason", "voidedAt", "voidedById" FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE UNIQUE INDEX "transactions_receiptNumber_key" ON "transactions"("receiptNumber");
CREATE INDEX "transactions_bookingId_idx" ON "transactions"("bookingId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
