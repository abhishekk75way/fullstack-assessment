import cron from "node-cron";
import prisma from "@/common/lib/prisma";
import { sendEmail } from "./email";

cron.schedule("* * * * *", async () => {
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5); 

  const reminders = await prisma.reminder.findMany({
    where: { time: currentTime },
    include: { 
      habit: { 
        include: { 
          user: true,
          completions: true 
        } 
      } 
    },
  });

  for (const r of reminders) {
    const habit = r.habit;
    const userEmail = habit.user?.email;

    if (!userEmail) continue;

    await sendEmail(
      userEmail,
      "Habit Reminder",
      `Hi ${habit.user.fullName}! Time to complete your habit: "${habit.title}"`
    );

    const streak = habit.completions.length;
    const milestones = [7, 14, 21, 30, 50, 100];
    const milestoneReached = milestones.find(m => streak === m);

    if (milestoneReached) {
      await sendEmail(
        userEmail,
        "Milestone Achieved!",
        `Congratulations! You've reached a ${milestoneReached}-day streak for "${habit.title}". Keep going!`
      );
    }

    await prisma.reminder.delete({
        where: { id: r.id },
    });
  }
});
