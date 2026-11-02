/*
  Warnings:

  - You are about to drop the `reschedule_histories` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "reschedule_histories";
PRAGMA foreign_keys=on;
