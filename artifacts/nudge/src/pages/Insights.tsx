import { useGetInsights } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Sparkles, AlertCircle, TrendingUp, Info } from "lucide-react";

const SEVERITY_COLORS = {
  info: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
  notice: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800",
  positive: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800",
};

const SEVERITY_ICONS = {
  info: Info,
  notice: AlertCircle,
  positive: TrendingUp,
};

export default function Insights() {
  const { data: insights, isLoading } = useGetInsights();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-muted rounded animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-48 bg-card rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          AI Analysis
        </div>
        <h1 className="text-3xl font-serif tracking-tight text-foreground mb-2">
          Behavioral Insights
        </h1>
        <p className="text-muted-foreground text-lg font-light max-w-xl">
          We've noticed a few patterns in your spending. No judgment—just gentle observations to help you understand yourself better.
        </p>
      </header>

      {insights?.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border rounded-3xl">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-foreground mb-2">Still learning</h3>
          <p className="text-sm text-muted-foreground">Keep logging your expenses. We'll show insights here soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights?.map((insight, i) => {
            const Icon = SEVERITY_ICONS[insight.severity];
            const colorClass = SEVERITY_COLORS[insight.severity];
            
            return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`p-6 rounded-3xl border ${colorClass} relative overflow-hidden`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg mb-2">{insight.title}</h3>
                    <p className="text-sm leading-relaxed opacity-90">{insight.description}</p>
                    
                    {(insight.value || insight.label) && (
                      <div className="mt-4 pt-4 border-t border-current/10 flex items-end gap-2">
                        {insight.value && (
                          <span className="text-3xl font-serif font-medium leading-none">
                            {insight.value}
                          </span>
                        )}
                        {insight.label && (
                          <span className="text-sm opacity-80 uppercase tracking-wider font-medium mb-0.5">
                            {insight.label}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
