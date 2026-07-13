import { Router, type IRouter } from "express";
import { eq, and, isNull, sql } from "drizzle-orm";
import { db, expensesTable, reflectionsTable } from "@workspace/db";

const router: IRouter = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

// Get expenses that are 7+ days old and have no reflection yet
router.get("/reflections/pending", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const cutoff = sevenDaysAgo.toISOString().slice(0, 10);

  const expenses = await db
    .select()
    .from(expensesTable)
    .where(
      and(
        eq(expensesTable.userId, userId),
        sql`${expensesTable.date} <= ${cutoff}`,
      ),
    );

  // Filter out those that already have a reflection
  const withReflections = await Promise.all(
    expenses.map(async (expense) => {
      const [reflection] = await db
        .select()
        .from(reflectionsTable)
        .where(eq(reflectionsTable.expenseId, expense.id));
      return { expense, reflection };
    }),
  );

  const pending = withReflections
    .filter(({ reflection }) => !reflection)
    .map(({ expense }) => ({
      ...expense,
      amount: parseFloat(expense.amount),
      reflection: null,
    }));

  res.json(pending);
});

router.get("/reflections", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const reflections = await db
    .select()
    .from(reflectionsTable)
    .where(eq(reflectionsTable.userId, userId));

  res.json(reflections);
});

router.post("/reflections", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const { expenseId, response } = req.body;

  if (!expenseId || !response) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  // Check expense belongs to user
  const [expense] = await db
    .select()
    .from(expensesTable)
    .where(and(eq(expensesTable.id, expenseId), eq(expensesTable.userId, userId)));

  if (!expense) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  // Upsert reflection (one per expense)
  const existing = await db
    .select()
    .from(reflectionsTable)
    .where(eq(reflectionsTable.expenseId, expenseId));

  if (existing.length > 0) {
    const [updated] = await db
      .update(reflectionsTable)
      .set({ response })
      .where(eq(reflectionsTable.expenseId, expenseId))
      .returning();
    res.status(201).json(updated);
    return;
  }

  const [reflection] = await db
    .insert(reflectionsTable)
    .values({ expenseId, userId, response })
    .returning();

  res.status(201).json(reflection);
});

export default router;
