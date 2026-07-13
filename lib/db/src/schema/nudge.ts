import {
  pgTable,
  serial,
  text,
  numeric,
  date,
  boolean,
  timestamp,
  integer,
  unique,
  foreignKey,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ── Expenses ──────────────────────────────────────────────────────────────────
export const expensesTable = pgTable("expenses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // food | coffee | shopping | entertainment | transport | education | health | bills | travel | other
  merchant: text("merchant").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  time: text("time").notNull(), // HH:MM
  note: text("note"),
  mood: text("mood").notNull(), // happy | calm | stressed | sad | bored | excited | tired
  purchaseReason: text("purchase_reason").notNull(), // needed_it | wanted_it | impulse | rewarded_myself | sale | friends | stress_relief | not_sure
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertExpenseSchema = createInsertSchema(expensesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expensesTable.$inferSelect;

// ── Reflections ───────────────────────────────────────────────────────────────
export const reflectionsTable = pgTable(
  "reflections",
  {
    id: serial("id").primaryKey(),
    expenseId: integer("expense_id").notNull(),
    userId: text("user_id").notNull(),
    response: text("response").notNull(), // buy_again | okay | didnt_need_it
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("reflections_expense_id_unique").on(table.expenseId),
    foreignKey({
      columns: [table.expenseId],
      foreignColumns: [expensesTable.id],
      name: "reflections_expense_id_fk",
    }).onDelete("cascade"),
  ],
);

export const insertReflectionSchema = createInsertSchema(reflectionsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertReflection = z.infer<typeof insertReflectionSchema>;
export type Reflection = typeof reflectionsTable.$inferSelect;

// ── Challenges ────────────────────────────────────────────────────────────────
export const challengesTable = pgTable("challenges", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  weekStart: date("week_start", { mode: "string" }).notNull(),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertChallengeSchema = createInsertSchema(challengesTable).omit({
  id: true,
  createdAt: true,
  completed: true,
  completedAt: true,
});
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challengesTable.$inferSelect;
