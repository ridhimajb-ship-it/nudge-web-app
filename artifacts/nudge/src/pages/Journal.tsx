import { useState } from "react";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { useListExpenses } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Filter } from "lucide-react";
import { Link } from "wouter";

const CATEGORY_EMOJIS: Record<string, string> = {
  food: "🍜", coffee: "☕", shopping: "🛍️", entertainment: "🎬",
  transport: "🚗", education: "📚", health: "💊", bills: "📄",
  travel: "✈️", other: "🔮"
};

const MOOD_EMOJIS: Record<string, string> = {
  happy: "😊", calm: "😌", stressed: "😤", sad: "😢",
  bored: "😐", excited: "🤩", tired: "😴"
};

export default function Journal() {
  const [month, setMonth] = useState<string>(format(new Date(), "yyyy-MM"));
  const [category, setCategory] = useState<string>("all");

  const { data: expenses, isLoading } = useListExpenses({ 
    month,
    ...(category !== "all" ? { category } : {})
  });

  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return {
      value: format(d, "yyyy-MM"),
      label: format(d, "MMMM yyyy")
    };
  });

  // Group by date
  const groupedExpenses = expenses?.reduce((acc, expense) => {
    const date = expense.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(expense);
    return acc;
  }, {} as Record<string, typeof expenses>) || {};

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-tight text-foreground mb-1">Journal</h1>
          <p className="text-muted-foreground text-sm">Your spending history, day by day.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-[160px] rounded-full bg-card h-10 border-border">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {months.map(m => (
                <SelectItem key={m.value} value={m.value} className="rounded-xl">{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-[140px] rounded-full bg-card h-10 border-border">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all" className="rounded-xl">All Categories</SelectItem>
              {Object.keys(CATEGORY_EMOJIS).map(c => (
                <SelectItem key={c} value={c} className="rounded-xl capitalize">
                  {CATEGORY_EMOJIS[c]} {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2].map(i => (
            <div key={i} className="space-y-4">
              <div className="h-6 w-32 bg-muted rounded animate-pulse" />
              {[1, 2].map(j => (
                <div key={j} className="h-24 bg-card rounded-2xl animate-pulse" />
              ))}
            </div>
          ))}
        </div>
      ) : expenses?.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border rounded-3xl">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto text-3xl mb-6">
            📝
          </div>
          <h3 className="font-serif text-xl text-foreground mb-2">No entries found</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            You don't have any logged expenses matching these filters.
          </p>
          <Link href="/log">
            <Button className="rounded-full">Log an Expense</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(groupedExpenses).sort((a, b) => b[0].localeCompare(a[0])).map(([date, dayExpenses], dayIndex) => (
            <div key={date}>
              <h2 className="text-sm font-medium text-muted-foreground mb-4 sticky top-[72px] bg-background/90 backdrop-blur-sm py-2 z-10">
                {format(parseISO(date), "EEEE, MMMM d")}
              </h2>
              <div className="space-y-3">
                {dayExpenses.map((expense, index) => (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (dayIndex * 0.1) + (index * 0.05) }}
                    className="bg-card border border-border p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden"
                  >
                    {/* Decorative reflection badge if reflected */}
                    {expense.reflection && (
                      <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-bl-full border-b border-l border-primary/10 flex items-start justify-end p-3">
                        <span className="text-[10px] font-medium text-primary">Reflected</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-2xl shadow-sm">
                          {CATEGORY_EMOJIS[expense.category] || "📦"}
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground text-lg">{expense.merchant}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                            <span className="capitalize font-medium">{expense.category}</span>
                            <span>•</span>
                            <span>{expense.time}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-xl font-serif text-foreground pr-8 md:pr-0">
                        ${expense.amount.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border/50">
                      <div className="px-3 py-1 rounded-full bg-background border border-border text-xs flex items-center gap-1.5">
                        <span>{MOOD_EMOJIS[expense.mood]}</span>
                        <span className="text-muted-foreground capitalize font-medium">{expense.mood}</span>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-background border border-border text-xs text-muted-foreground capitalize font-medium">
                        {expense.purchaseReason.replace(/_/g, ' ')}
                      </div>
                    </div>

                    {expense.note && (
                      <div className="mt-4 text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl italic font-serif">
                        "{expense.note}"
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
