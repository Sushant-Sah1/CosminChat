-- CreateTable
CREATE TABLE "public"."Friends" (
    "id" TEXT NOT NULL,
    "userid1" INTEGER NOT NULL,
    "userid2" INTEGER NOT NULL,

    CONSTRAINT "Friends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Directchat" (
    "id" SERIAL NOT NULL,
    "message" TEXT NOT NULL,
    "sendtime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "friendid" TEXT NOT NULL,
    "sender" INTEGER NOT NULL,

    CONSTRAINT "Directchat_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Friends" ADD CONSTRAINT "Friends_userid1_fkey" FOREIGN KEY ("userid1") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Friends" ADD CONSTRAINT "Friends_userid2_fkey" FOREIGN KEY ("userid2") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Directchat" ADD CONSTRAINT "Directchat_friendid_fkey" FOREIGN KEY ("friendid") REFERENCES "public"."Friends"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Directchat" ADD CONSTRAINT "Directchat_sender_fkey" FOREIGN KEY ("sender") REFERENCES "public"."Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
