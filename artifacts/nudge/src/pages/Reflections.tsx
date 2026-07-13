import { useState } from "react";
import { useListPendingReflections, useCreateReflection } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
type ReflectionInputResponse = "buy_again" | "okay" | "didnt_need_it";
import { Heart } from "lucide-react";

const CATEGORY_EMOJIS: Record<string, string> = {
  food: "🍜", coffee: "☕", shopping: "🛍️", entertainment: "🎬",
  transport: "🚗", education: "📚", health: "💊", bills: "📄",
  travel: "✈️", other: "🔮"
};

const RESPONSES = [
  { id: "buy_again", emoji: "❤️", label: "I'd buy it again", color: "text-rose-500 bg-rose-50 border-rose-100 dark:bg-rose-950/30 dark:border-rose-900" },
  { id: "okay", emoji: "🙂", label: "It was okay", color: "text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-amber-900" },
  { id: "didnt_need_it", emoji: "😅", label: "Didn't really need it", color: "text-slate-500 bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800" },
];

export default function Reflections() {
  const queryClient = useQueryClient();
  const { data: pending, isLoading } = useListPendingReflections();
  const createReflection = useCreateReflection();

  const handleReflect = (expenseId: number, response: string) => {
    createReflection.mutate(
      {
        data: {
          expenseId,
          response: response as ReflectionInputResponse
        }
      },
      {
        onSuccess: () => {
          toast.success("Reflection saved");
          queryClient.invalidateQueries({ queryKey: ["/api/reflections/pending"] });
          queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-muted rounded animate-pulse mb-8" />
        <div className="h-64 bg-card rounded-3xl animate-pulse max-w-lg mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-10 text-center max-w-xl mx-auto pt-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-4">
          <Heart className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-serif tracking-tight text-foreground mb-3">
          Time to Reflect
        </h1>
        <p className="text-muted-foreground">
          Look back at expenses from a week ago. With the benefit of hindsight, how do you feel about them now?
        </p>
      </header>

      {(!pending || pending.length === 0) ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-card border border-border rounded-3xl max-w-lg mx-auto"
        >
          <div className="text-5xl mb-4">✨</div>
          <h3 className="font-medium text-lg text-foreground mb-2">All caught up!</h3>
          <p className="text-muted-foreground text-sm">
            Check back later to reflect on your recent purchases.
          </p>
        </motion.div>
      ) : (
        <div className="max-w-lg mx-auto relative">
          <AnimatePresence mode="popLayout">
            {pending.map((expense, index) => {
              // Only show the first item in the stack
              if (index !== 0) return null;
              
              return (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -100, rotate: -5 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="bg-card border border-border rounded-[2rem] shadow-lg p-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] -z-10" />
                  
                  <div className="text-center mb-8">
                    <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                      {format(new Date(expense.date), "MMM d, yyyy")}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center mb-10">
                    <div className="w-20 h-20 rounded-3xl bg-secondary flex items-center justify-center text-4xl shadow-sm mb-6">
                      {CATEGORY_EMOJIS[expense.category] || "📦"}
                    </div>
                    <h2 className="text-2xl font-serif text-foreground mb-2 text-center">{expense.merchant}</h2>
                    <div className="text-4xl font-light text-foreground">${expense.amount.toFixed(2)}</div>
                  </div>

                  {expense.note && (
                    <div className="bg-muted p-4 rounded-2xl mb-8 italic text-center text-sm text-muted-foreground border border-border/50">
                      "{expense.note}"
                    </div>
                  )}

                  <div className="space-y-3">
                    {RESPONSES.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => handleReflect(expense.id, r.id)}
                        disabled={createReflection.isPending}
                        className={`w-full p-4 rounded-2xl border flex items-center justify-center gap-3 transition-transform hover:scale-[1.02] active:scale-[0.98] ${r.color}`}
                      >
                        <span className="text-xl">{r.emoji}</span>
                        <span className="font-medium">{r.label}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {/* Stack effect background cards */}
          {pending.length > 1 && (
            <div className="absolute top-4 left-4 right-4 h-full bg-card/50 border border-border rounded-[2rem] -z-10 transform scale-95 opacity-50" />
          )}
          {pending.length > 2 && (
            <div className="absolute top-8 left-8 right-8 h-full bg-card/20 border border-border rounded-[2rem] -z-20 transform scale-90 opacity-25" />
          )}
        </div>
      )}
    </div>
  );
}
