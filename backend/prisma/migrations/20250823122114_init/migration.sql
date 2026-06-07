/*
  Warnings:

  - You are about to drop the column `sender` on the `Directchat` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Directchat" DROP CONSTRAINT "Directchat_sender_fkey";

-- AlterTable
ALTER TABLE "public"."Directchat" DROP COLUMN "sender",
ADD COLUMN     "serversent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "userid" INTEGER;

-- AddForeignKey
ALTER TABLE "public"."Directchat" ADD CONSTRAINT "Directchat_userid_fkey" FOREIGN KEY ("userid") REFERENCES "public"."Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
