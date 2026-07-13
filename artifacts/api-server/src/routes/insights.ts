import { Router, type IRouter } from "express";
import { eq, and, desc, sql } from "drizzle-orm";
import { db, expensesTable, reflectionsTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

router.get("/insights", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const expenses = await db
    .select()
    .from(expensesTable)
    .where(eq(expensesTable.userId, userId))
    .orderBy(desc(expensesTable.date));

  const insights: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    severity: string;
    value?: number | null;
    label?: string | null;
  }> = [];

  if (expenses.length === 0) {
    res.json(insights);
    return;
  }

  // Late-night spending (after 9pm)
  const lateNight = expenses.filter((e) => {
    const hour = parseInt(e.time.split(":")[0], 10);
    return hour >= 21;
  });
  if (lateNight.length >= 2) {
    const total = lateNight.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "late_night",
      title: "Night Owl Spending",
      description: `You've made ${lateNight.length} purchases after 9pm, totaling $${total.toFixed(2)}. Late-night spending is often more impulsive — something to explore.`,
      type: "late_night",
      severity: "notice",
      value: lateNight.length,
      label: `$${total.toFixed(2)} after 9pm`,
    });
  }

  // Weekend spending
  const weekendExpenses = expenses.filter((e) => {
    const day = new Date(e.date).getDay();
    return day === 0 || day === 6;
  });
  if (weekendExpenses.length >= 2) {
    const total = weekendExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "weekend",
      title: "Weekend Splurge Pattern",
      description: `${weekendExpenses.length} of your purchases happen on weekends ($${total.toFixed(2)} total). Weekends tend to bring more social spending.`,
      type: "weekend",
      severity: "info",
      value: weekendExpenses.length,
      label: `$${total.toFixed(2)} on weekends`,
    });
  }

  // Coffee habit
  const coffeeExpenses = expenses.filter((e) => e.category === "coffee");
  if (coffeeExpenses.length >= 3) {
    const total = coffeeExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "coffee_habit",
      title: "Coffee Lover",
      description: `You've grabbed coffee ${coffeeExpenses.length} times, spending $${total.toFixed(2)}. There's no judgment here — you clearly know what you enjoy.`,
      type: "category_habit",
      severity: "info",
      value: coffeeExpenses.length,
      label: "Coffee purchases",
    });
  }

  // Impulse spending
  const impulse = expenses.filter((e) => e.purchaseReason === "impulse");
  if (impulse.length >= 2) {
    const total = impulse.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "impulse_pattern",
      title: "Impulse Moments",
      description: `${impulse.length} purchases were in-the-moment impulses ($${total.toFixed(2)}). Awareness is the first step — you're already building it.`,
      type: "impulse_pattern",
      severity: "notice",
      value: impulse.length,
      label: `$${total.toFixed(2)} impulse buys`,
    });
  }

  // Stress spending
  const stressExpenses = expenses.filter(
    (e) => e.mood === "stressed" || e.purchaseReason === "stress_relief",
  );
  if (stressExpenses.length >= 2) {
    const total = stressExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "stress_spending",
      title: "Stress & Spending",
      description: `Some of your purchases happen when you're feeling stressed ($${total.toFixed(2)} total). It's a very human pattern. Here's something I noticed.`,
      type: "category_habit",
      severity: "notice",
      value: stressExpenses.length,
      label: "Stress-related purchases",
    });
  }

  // Most satisfying (buy_again reflections)
  const reflections = await db
    .select()
    .from(reflectionsTable)
    .where(eq(reflectionsTable.userId, userId));

  const satisfying = reflections.filter((r) => r.response === "buy_again");
  if (satisfying.length >= 2) {
    const expenseIds = new Set(satisfying.map((r) => r.expenseId));
    const satisfyingExpenses = expenses.filter((e) => expenseIds.has(e.id));
    const topCategory =
      satisfyingExpenses.reduce(
        (acc, e) => {
          acc[e.category] = (acc[e.category] ?? 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );
    const topCat = Object.entries(topCategory).sort((a, b) => b[1] - a[1])[0];
    insights.push({
      id: "satisfaction",
      title: "Most Satisfying Purchases",
      description: `You'd buy ${satisfying.length} of your past purchases again — especially in ${topCat?.[0] ?? "various categories"}. You're spending well in these areas.`,
      type: "satisfaction",
      severity: "positive",
      value: satisfying.length,
      label: "Worth every penny",
    });
  }

  // Most regretted (didnt_need_it)
  const regretted = reflections.filter((r) => r.response === "didnt_need_it");
  if (regretted.length >= 2) {
    const regrettedExpenseIds = new Set(regretted.map((r) => r.expenseId));
    const regrettedExpenses = expenses.filter((e) =>
      regrettedExpenseIds.has(e.id),
    );
    const total = regrettedExpenses.reduce(
      (s, e) => s + parseFloat(e.amount),
      0,
    );
    insights.push({
      id: "regret",
      title: "Purchases Worth Revisiting",
      description: `Looking back, ${regretted.length} purchases didn't feel necessary ($${total.toFixed(2)}). This kind of reflection is exactly what makes you more intentional over time.`,
      type: "regret",
      severity: "notice",
      value: regretted.length,
      label: `$${total.toFixed(2)} in retrospect`,
    });
  }

  // Shopping streak
  const shopping = expenses.filter((e) => e.category === "shopping");
  if (shopping.length >= 4) {
    const total = shopping.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "shopping_streak",
      title: "Shopping Streak",
      description: `You've been on a bit of a shopping run — ${shopping.length} purchases totaling $${total.toFixed(2)}. No judgment, just something to notice.`,
      type: "streak",
      severity: "notice",
      value: shopping.length,
      label: "Shopping visits",
    });
  }

  // Food delivery
  const foodExpenses = expenses.filter((e) => e.category === "food");
  if (foodExpenses.length >= 5) {
    const total = foodExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);
    insights.push({
      id: "food_habit",
      title: "Food Habits",
      description: `Food is your most frequent category with ${foodExpenses.length} purchases ($${total.toFixed(2)}). You clearly enjoy eating well — nothing wrong with that.`,
      type: "category_habit",
      severity: "info",
      value: foodExpenses.length,
      label: `$${total.toFixed(2)} on food`,
    });
  }

  res.json(insights);
});

export default router;
