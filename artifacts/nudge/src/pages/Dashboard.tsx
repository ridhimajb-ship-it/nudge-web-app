import { useGetDashboard, getGetDashboardQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, Tooltip, BarChart, Bar } from "recharts";
import { ArrowUpRight, TrendingDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const CATEGORY_EMOJIS: Record<string, string> = {
  food: "🍜", coffee: "☕", shopping: "🛍️", entertainment: "🎬",
  transport: "🚗", education: "📚", health: "💊", bills: "📄",
  travel: "✈️", other: "🔮"
};

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Dashboard() {
  const { user } = useAuth();
  const today = new Date();
  const currentMonth = format(today, "yyyy-MM");

  const { data: dashboard, isLoading } = useGetDashboard(
    { month: currentMonth },
    { query: { enabled: !!user, queryKey: getGetDashboardQueryKey({ month: currentMonth }) } }
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-muted rounded-3xl animate-pulse" />
          <div className="h-32 bg-muted rounded-3xl animate-pulse" />
          <div className="h-32 bg-muted rounded-3xl animate-pulse" />
        </div>
        <div className="h-64 bg-muted rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="space-y-8 pb-10">
      <header>
        <h1 className="text-3xl font-serif tracking-tight text-foreground mb-1">
          Hello, {user?.firstName || "there"}.
        </h1>
        <p className="text-muted-foreground text-lg font-light">
          Here's your spending story for {format(today, "MMMM yyyy")}
        </p>
      </header>

      {/* AI Summary Card */}
      {dashboard.aiSummary && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/20 p-6 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Sparkles className="w-24 h-24 text-primary" />
          </div>
          <div className="relative z-10 flex gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-1">Monthly Note</h3>
              <p className="text-muted-foreground leading-relaxed">{dashboard.aiSummary}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card border border-border p-6 rounded-3xl shadow-sm"
        >
          <div className="text-sm font-medium text-muted-foreground mb-2">Total Spent</div>
          <div className="text-4xl font-serif tracking-tight text-foreground">
            ${dashboard.monthlyTotal.toFixed(2)}
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            <span>Looking good this month</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border p-6 rounded-3xl shadow-sm"
        >
          <div className="text-sm font-medium text-muted-foreground mb-2">Daily Average</div>
          <div className="text-4xl font-serif tracking-tight text-foreground">
            ${dashboard.avgPerDay.toFixed(2)}
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Across {dashboard.totalExpenses} purchases</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-secondary border border-border p-6 rounded-3xl shadow-sm flex flex-col justify-center items-start"
        >
          <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center text-xl mb-4">
            ✍️
          </div>
          <div className="text-lg font-medium text-foreground mb-1">Add a new log</div>
          <p className="text-sm text-muted-foreground mb-4">What did you buy today?</p>
          <Link href="/log" className="w-full">
            <Button className="w-full rounded-full bg-foreground text-background hover:bg-foreground/90">
              Log Expense
            </Button>
          </Link>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending Trend */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-border p-6 rounded-3xl shadow-sm"
        >
          <h3 className="font-medium text-foreground mb-6">Spending Trend</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dashboard.spendingTrend}>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(val) => format(new Date(val), "d")}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", boxShadow: "var(--shadow-sm)" }}
                  labelFormatter={(val) => format(new Date(val), "MMM d, yyyy")}
                  formatter={(val: number) => [`$${val.toFixed(2)}`, "Spent"]}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-center gap-8"
        >
          <div className="flex-1 w-full h-[250px]">
            <h3 className="font-medium text-foreground mb-2">Top Categories</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dashboard.byCategory}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {dashboard.byCategory.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: number) => [`$${val.toFixed(2)}`, "Spent"]}
                  contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 w-full space-y-4">
            {dashboard.byCategory.slice(0, 4).map((cat, i) => (
              <div key={cat.category} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm">
                    {CATEGORY_EMOJIS[cat.category] || "📦"}
                  </div>
                  <div className="text-sm font-medium capitalize">{cat.category}</div>
                </div>
                <div className="text-sm font-medium">${cat.total.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-medium text-lg text-foreground">Recent Log</h3>
          <Link href="/journal" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        
        {dashboard.recentExpenses.length > 0 ? (
          <div className="space-y-3">
            {dashboard.recentExpenses.map((expense) => (
              <div key={expense.id} className="bg-card border border-border p-4 rounded-2xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-xl">
                    {CATEGORY_EMOJIS[expense.category] || "📦"}
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{expense.merchant}</div>
                    <div className="text-xs text-muted-foreground capitalize flex items-center gap-2">
                      <span>{expense.category}</span>
                      <span>•</span>
                      <span>{format(new Date(expense.date), "MMM d")}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-foreground">${expense.amount.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-12 bg-card border border-border rounded-3xl">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto text-2xl mb-4">
              🌱
            </div>
            <h3 className="font-medium text-foreground mb-1">No expenses yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Your journal is waiting for its first entry.</p>
            <Link href="/log">
              <Button variant="outline" className="rounded-full">Log your first expense</Button>
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
