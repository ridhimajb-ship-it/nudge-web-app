import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, challengesTable, expensesTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

function getWeekStart(date: Date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

const CHALLENGE_POOL = [
  {
    title: "Skip one food delivery",
    description:
      "Cook at home or grab something simple instead of ordering in.",
  },
  {
    title: "Wait 24 hours before shopping",
    description:
      "Before any non-essential purchase, sleep on it. If you still want it tomorrow, go for it.",
  },
  {
    title: "Bring coffee from home twice",
    description:
      "Brew at home two mornings this week. Treat it like a ritual, not a sacrifice.",
  },
  {
    title: "No impulse purchases for 3 days",
    description:
      "For three days, only buy what you planned to buy. Notice how it feels.",
  },
  {
    title: "Track every purchase this week",
    description:
      "Log every expense, no matter how small. Awareness is the first step.",
  },
  {
    title: "Find a free alternative",
    description:
      "Replace one paid activity with a free one — a walk, a library book, a home workout.",
  },
  {
    title: "Review your subscriptions",
    description:
      "Take 10 minutes to look at what you're paying for monthly. Cancel one you forgot about.",
  },
  {
    title: "Cook one meal you'd usually order",
    description: "Pick a favorite takeout meal and make it yourself this week.",
  },
];

router.get("/challenges", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const weekStart = getWeekStart();

  // Get this week's challenges
  let challenges = await db
    .select()
    .from(challengesTable)
    .where(
      and(
        eq(challengesTable.userId, userId),
        eq(challengesTable.weekStart, weekStart),
      ),
    );

  // Generate challenges for this week if none exist
  if (challenges.length === 0) {
    // Look at user's spending to pick relevant challenges
    const recentExpenses = await db
      .select()
      .from(expensesTable)
      .where(eq(expensesTable.userId, userId))
      .orderBy(desc(expensesTable.date))
      .limit(20);

    const hasImpulse = recentExpenses.some((e) => e.purchaseReason === "impulse");
    const hasCoffee = recentExpenses.some((e) => e.category === "coffee");
    const hasFood = recentExpenses.some((e) => e.category === "food");

    // Pick 3 contextually relevant challenges
    const selected: typeof CHALLENGE_POOL = [];

    if (hasCoffee) selected.push(CHALLENGE_POOL[2]);
    if (hasFood) selected.push(CHALLENGE_POOL[0]);
    if (hasImpulse) selected.push(CHALLENGE_POOL[1]);

    // Fill remaining with random challenges
    const remaining = CHALLENGE_POOL.filter((c) => !selected.includes(c));
    while (selected.length < 3 && remaining.length > 0) {
      const idx = Math.floor(Math.random() * remaining.length);
      selected.push(remaining.splice(idx, 1)[0]);
    }

    const inserted = await db
      .insert(challengesTable)
      .values(
        selected.map((c) => ({
          userId,
          title: c.title,
          description: c.description,
          weekStart,
        })),
      )
      .returning();

    challenges = inserted;
  }

  res.json(
    challenges.map((c) => ({
      ...c,
      completedAt: c.completedAt?.toISOString() ?? null,
    })),
  );
});

router.post("/challenges/:id/complete", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;
  const id = parseInt(
    Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
    10,
  );

  const [updated] = await db
    .update(challengesTable)
    .set({ completed: true, completedAt: new Date() })
    .where(and(eq(challengesTable.id, id), eq(challengesTable.userId, userId)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Challenge not found" });
    return;
  }

  res.json({
    ...updated,
    completedAt: updated.completedAt?.toISOString() ?? null,
  });
});

export default router;
