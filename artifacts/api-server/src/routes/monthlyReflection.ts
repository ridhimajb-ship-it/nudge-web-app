import { Router, type IRouter } from "express";
import { eq, and, desc, sql } from "drizzle-orm";
import { db, expensesTable, reflectionsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

router.get("/monthly-reflection", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const now = new Date();
  const targetMonth =
    (req.query.month as string) ??
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const expenses = await db
    .select()
    .from(expensesTable)
    .where(
      and(
        eq(expensesTable.userId, userId),
        sql`${expensesTable.date} LIKE ${targetMonth + "%"}`,
      ),
    );

  if (expenses.length === 0) {
    res.json({
      text: "You haven't logged any expenses this month yet. Start tracking to get a personalized reflection at the end of the month.",
      month: targetMonth,
    });
    return;
  }

  // Reflections scoped to expenses in this month only
  const expenseIds = expenses.map((e) => e.id);
  const reflections =
    expenseIds.length > 0
      ? await db
          .select()
          .from(reflectionsTable)
          .where(
            and(
              eq(reflectionsTable.userId, userId),
              sql`${reflectionsTable.expenseId} = ANY(${sql.raw(`ARRAY[${expenseIds.join(",")}]::int[]`)})`,
            ),
          )
      : [];

  const totalSpend = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const categoryMap = new Map<string, number>();
  const moodMap = new Map<string, number>();
  const reasonMap = new Map<string, number>();

  for (const e of expenses) {
    categoryMap.set(e.category, (categoryMap.get(e.category) ?? 0) + 1);
    moodMap.set(e.mood, (moodMap.get(e.mood) ?? 0) + 1);
    reasonMap.set(e.purchaseReason, (reasonMap.get(e.purchaseReason) ?? 0) + 1);
  }

  const topCategories = Array.from(categoryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat, count]) => `${cat} (${count}x)`);

  const topMoods = Array.from(moodMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([mood]) => mood);

  const impulseCount = reasonMap.get("impulse") ?? 0;
  const neededCount = reasonMap.get("needed_it") ?? 0;
  const regretCount = reflections.filter((r) => r.response === "didnt_need_it").length;
  const satisfyCount = reflections.filter((r) => r.response === "buy_again").length;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 300,
      messages: [
        {
          role: "system",
          content: `You are Nudge, a warm and encouraging spending companion for Gen Z. Write a personal, heartfelt monthly reflection (3-4 sentences) for the user. 

Rules:
- Never use shame or guilt language. Never say "you overspent" or "you should have".
- Use phrases like "Here's something I noticed", "You've been more mindful", "Small habits create big changes".
- Be specific about their actual patterns — don't make things up.
- Keep it warm, encouraging, and conversational.
- Do not use bullet points or headers. Just a flowing reflection.`,
        },
        {
          role: "user",
          content: `Month: ${targetMonth}
Total spent: $${totalSpend.toFixed(2)} across ${expenses.length} purchases
Top categories: ${topCategories.join(", ")}
Most common moods while spending: ${topMoods.join(", ")}
Impulse purchases: ${impulseCount}
Intentional purchases (needed it): ${neededCount}
Purchases reflected as "I'd buy again": ${satisfyCount}
Purchases reflected as "probably didn't need it": ${regretCount}`,
        },
      ],
    });

    const text = completion.choices[0]?.message?.content ?? "This month showed some interesting patterns in your spending. Keep logging to get deeper insights next month.";

    res.json({ text, month: targetMonth });
  } catch (err) {
    res.json({
      text: `This month you logged ${expenses.length} expenses totaling $${totalSpend.toFixed(2)}. Your top spending areas were ${topCategories.slice(0, 2).join(" and ")}. Keep reflecting on your purchases — awareness is the first step toward more intentional spending.`,
      month: targetMonth,
    });
  }
});

export default router;
