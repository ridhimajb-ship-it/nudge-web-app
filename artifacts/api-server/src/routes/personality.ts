import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, expensesTable, reflectionsTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

router.get("/personality", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const expenses = await db
    .select()
    .from(expensesTable)
    .where(eq(expensesTable.userId, userId));

  if (expenses.length === 0) {
    res.json({
      types: [],
      summary:
        "Start logging expenses to discover your spending personality. Small habits reveal big patterns.",
    });
    return;
  }

  const reflections = await db
    .select()
    .from(reflectionsTable)
    .where(eq(reflectionsTable.userId, userId));

  const types: Array<{
    id: string;
    emoji: string;
    name: string;
    description: string;
  }> = [];

  const totalSpend = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);

  // Night Owl
  const lateNight = expenses.filter((e) => {
    const h = parseInt(e.time.split(":")[0], 10);
    return h >= 21;
  });
  if (lateNight.length / expenses.length > 0.2) {
    const total = lateNight.reduce((s, e) => s + parseFloat(e.amount), 0);
    types.push({
      id: "night_owl",
      emoji: "🌙",
      name: "Night Owl",
      description: `${Math.round((lateNight.length / expenses.length) * 100)}% of your purchases happen after 9pm — you come alive when the rest of the world winds down.`,
    });
  }

  // Impulse Shopper
  const impulse = expenses.filter((e) => e.purchaseReason === "impulse");
  if (impulse.length / expenses.length > 0.25) {
    types.push({
      id: "impulse_shopper",
      emoji: "🛍️",
      name: "Impulse Shopper",
      description: `A quarter of your purchases are spontaneous moments of joy. You live in the present — but future-you is watching.`,
    });
  }

  // Coffee Lover
  const coffee = expenses.filter((e) => e.category === "coffee");
  if (coffee.length >= 4) {
    const coffeeTotal = coffee.reduce((s, e) => s + parseFloat(e.amount), 0);
    types.push({
      id: "coffee_lover",
      emoji: "☕",
      name: "Coffee Lover",
      description: `${coffee.length} coffee runs totaling $${coffeeTotal.toFixed(2)}. Your daily ritual is sacred — and honestly, valid.`,
    });
  }

  // Intentional Learner
  const education = expenses.filter((e) => e.category === "education");
  if (education.length >= 2) {
    const edTotal = education.reduce((s, e) => s + parseFloat(e.amount), 0);
    types.push({
      id: "intentional_learner",
      emoji: "📚",
      name: "Intentional Learner",
      description: `You invest in yourself — $${edTotal.toFixed(2)} on education and growth. These purchases tend to pay back in ways money can't measure.`,
    });
  }

  // Social Spender
  const social = expenses.filter(
    (e) => e.purchaseReason === "friends" || e.category === "entertainment",
  );
  if (social.length / expenses.length > 0.3) {
    types.push({
      id: "social_spender",
      emoji: "🎉",
      name: "Social Butterfly",
      description: `You spend with people in mind — experiences, friends, good times. Your money follows your relationships.`,
    });
  }

  // Mindful Spender
  const needed = expenses.filter((e) => e.purchaseReason === "needed_it");
  const satisfying = reflections.filter((r) => r.response === "buy_again");
  if (needed.length / expenses.length > 0.5 || satisfying.length / Math.max(reflections.length, 1) > 0.6) {
    types.push({
      id: "mindful_spender",
      emoji: "🧘",
      name: "Mindful Spender",
      description: `Most of what you buy is intentional. You spend with purpose and rarely regret it — a rare quality worth celebrating.`,
    });
  }

  // Weekend Warrior
  const weekendExpenses = expenses.filter((e) => {
    const d = new Date(e.date).getDay();
    return d === 0 || d === 6;
  });
  if (weekendExpenses.length / expenses.length > 0.4) {
    types.push({
      id: "weekend_warrior",
      emoji: "🏃",
      name: "Weekend Warrior",
      description: `You save your spending energy for weekends. When you finally cut loose, you commit to it.`,
    });
  }

  // Default if no personality detected
  if (types.length === 0) {
    types.push({
      id: "explorer",
      emoji: "🌱",
      name: "Explorer",
      description: `You're still building your spending story. Keep logging — your personality will emerge as the data grows.`,
    });
  }

  const summary =
    types.length === 1
      ? `Your dominant personality is "${types[0].name}". ${types[0].description}`
      : `You embody a mix of personalities: ${types.map((t) => t.name).join(", ")}. Each one reflects a different side of how you relate to money.`;

  res.json({ types, summary });
});

export default router;
