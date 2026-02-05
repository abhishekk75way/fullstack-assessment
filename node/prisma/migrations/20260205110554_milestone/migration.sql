-- CreateTable
CREATE TABLE "Reminder" (
    "id" SERIAL NOT NULL,
    "habitId" INTEGER NOT NULL,
    "time" TEXT NOT NULL,

    CONSTRAINT "Reminder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Reminder_habitId_time_key" ON "Reminder"("habitId", "time");

-- AddForeignKey
ALTER TABLE "Reminder" ADD CONSTRAINT "Reminder_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
