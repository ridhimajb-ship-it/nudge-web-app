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

async function getExpenseWithReflection(id: number, userId: string) {
  const [expense] = await db
    .select()
    .from(expensesTable)
    .where(and(eq(expensesTable.id, id), eq(expensesTable.userId, userId)));

  if (!expense) return null;

  const [reflection] = await db
    .select()
    .from(reflectionsTable)
    .where(eq(reflectionsTable.expenseId, id));

  return {
    ...expense,
    amount: parseFloat(expense.amount),
    reflection: reflection ?? null,
  };
}

router.get("/expenses", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const { month, category, limit } = req.query as Record<string, string>;
  const limitNum = parseInt(limit ?? "50", 10);

  let query = db
    .select()
    .from(expensesTable)
    .where(eq(expensesTable.userId, userId))
    .$dynamic();

  const expenses = await db
    .select()
    .from(expensesTable)
    .where(eq(expensesTable.userId, userId))
    .orderBy(desc(expensesTable.date), desc(expensesTable.createdAt))
    .limit(limitNum);

  const filtered = expenses.filter((e) => {
    if (month && !e.date.startsWith(month)) return false;
    if (category && e.category !== category) return false;
    return true;
  });

  const withReflections = await Promise.all(
    filtered.map(async (expense) => {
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

  res.json(withReflections);
});

router.post("/expenses", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;

  const { amount, category, merchant, date, time, note, mood, purchaseReason } = req.body;

  if (!amount || !category || !merchant || !date || !time || !mood || !purchaseReason) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [expense] = await db
    .insert(expensesTable)
    .values({
      userId,
      amount: String(amount),
      category,
      merchant,
      date,
      time,
      note: note ?? null,
      mood,
      purchaseReason,
    })
    .returning();

  res.status(201).json({ ...expense, amount: parseFloat(expense.amount), reflection: null });
});

router.get("/expenses/:id", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);

  const expense = await getExpenseWithReflection(id, userId);
  if (!expense) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  res.json(expense);
});

router.patch("/expenses/:id", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);

  const { amount, category, merchant, date, time, note, mood, purchaseReason } = req.body;
  const updates: Record<string, any> = {};
  if (amount !== undefined) updates.amount = String(amount);
  if (category !== undefined) updates.category = category;
  if (merchant !== undefined) updates.merchant = merchant;
  if (date !== undefined) updates.date = date;
  if (time !== undefined) updates.time = time;
  if (note !== undefined) updates.note = note;
  if (mood !== undefined) updates.mood = mood;
  if (purchaseReason !== undefined) updates.purchaseReason = purchaseReason;

  const [updated] = await db
    .update(expensesTable)
    .set(updates)
    .where(and(eq(expensesTable.id, id), eq(expensesTable.userId, userId)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  const expense = await getExpenseWithReflection(updated.id, userId);
  res.json(expense);
});

router.delete("/expenses/:id", async (req: any, res): Promise<void> => {
  if (!requireAuth(req, res)) return;
  const userId = req.user!.id;
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);

  const [deleted] = await db
    .delete(expensesTable)
    .where(and(eq(expensesTable.id, id), eq(expensesTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Expense not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
