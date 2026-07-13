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

router.get("/dashboard", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const now = new Date();
  const targetMonth =
    (req.query.month as string) ??
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const allExpenses = await db
    .select()
    .from(expensesTable)
    .where(
      and(
        eq(expensesTable.userId, userId),
        sql`${expensesTable.date} LIKE ${targetMonth + "%"}`,
      ),
    )
    .orderBy(desc(expensesTable.date));

  const monthlyTotal = allExpenses.reduce(
    (sum, e) => sum + parseFloat(e.amount),
    0,
  );

  // By category
  const categoryMap = new Map<string, { total: number; count: number }>();
  for (const e of allExpenses) {
    const cur = categoryMap.get(e.category) ?? { total: 0, count: 0 };
    categoryMap.set(e.category, {
      total: cur.total + parseFloat(e.amount),
      count: cur.count + 1,
    });
  }
  const byCategory = Array.from(categoryMap.entries())
    .map(([category, { total, count }]) => ({ category, total, count }))
    .sort((a, b) => b.total - a.total);

  // Daily spending trend
  const dailyMap = new Map<string, number>();
  for (const e of allExpenses) {
    const cur = dailyMap.get(e.date) ?? 0;
    dailyMap.set(e.date, cur + parseFloat(e.amount));
  }
  const spendingTrend = Array.from(dailyMap.entries())
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Mood breakdown
  const moodMap = new Map<string, { count: number; total: number }>();
  for (const e of allExpenses) {
    const cur = moodMap.get(e.mood) ?? { count: 0, total: 0 };
    moodMap.set(e.mood, {
      count: cur.count + 1,
      total: cur.total + parseFloat(e.amount),
    });
  }
  const moodBreakdown = Array.from(moodMap.entries())
    .map(([mood, { count, total }]) => ({ mood, count, total }))
    .sort((a, b) => b.count - a.count);

  // Recent expenses with reflections (last 5)
  const recent = allExpenses.slice(0, 5);
  const recentWithReflections = await Promise.all(
    recent.map(async (expense) => {
      const [reflection] = await db
        .select()
        .from(reflectionsTable)
        .where(eq(reflectionsTable.expenseId, expense.id));
      return {
        ...expense,
        amount: parseFloat(expense.amount),
        reflection: reflection ?? null,
      };
    }),
  );

  // Days elapsed in the target month (capped to today for the current month)
  const [targetYear, targetMonthNum] = targetMonth.split("-").map(Number);
  const isCurrentMonth =
    targetYear === now.getFullYear() && targetMonthNum === now.getMonth() + 1;
  const daysElapsed = isCurrentMonth
    ? Math.max(1, now.getDate())
    : new Date(targetYear, targetMonthNum, 0).getDate(); // last day of month = total days
  const avgPerDay = monthlyTotal / daysElapsed;

  // AI summary (non-blocking)
  let aiSummary: string | null = null;
  if (allExpenses.length >= 3) {
    try {
      const topCategories = byCategory
        .slice(0, 3)
        .map((c) => `${c.category} ($${c.total.toFixed(2)})`)
        .join(", ");
      const topMood = moodBreakdown[0]?.mood ?? "mixed";
      const impulseCount = allExpenses.filter(
        (e) => e.purchaseReason === "impulse",
      ).length;

      const completion = await openai.chat.completions.create({
        model: "gpt-5-mini",
        max_completion_tokens: 120,
        messages: [
          {
            role: "system",
            content:
              "You are Nudge, a warm and supportive spending companion. Write a short, encouraging 2-sentence summary of the user's spending this month. Never shame. Use gentle language. No bullet points.",
          },
          {
            role: "user",
            content: `Month: ${targetMonth}. Total spent: $${monthlyTotal.toFixed(2)}. Top categories: ${topCategories}. Most common mood: ${topMood}. Impulse purchases: ${impulseCount}. Total transactions: ${allExpenses.length}.`,
          },
        ],
      });
      aiSummary = completion.choices[0]?.message?.content ?? null;
    } catch {
      // AI summary is optional
      aiSummary = null;
    }
  }

  res.json({
    monthlyTotal,
    totalExpenses: allExpenses.length,
    avgPerDay,
    byCategory,
    recentExpenses: recentWithReflections,
    spendingTrend,
    moodBreakdown,
    aiSummary,
  });
});

export default router;
