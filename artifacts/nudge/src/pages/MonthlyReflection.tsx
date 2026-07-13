import { useState } from "react";
import { format } from "date-fns";
import { useGetMonthlyReflection } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Calendar, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MonthlyReflection() {
  const [month, setMonth] = useState<string>(format(new Date(), "yyyy-MM"));

  const { data: reflection, isLoading } = useGetMonthlyReflection({ month });

  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return {
      value: format(d, "yyyy-MM"),
      label: format(d, "MMMM yyyy")
    };
  });

  return (
    <div className="space-y-8 pb-10 max-w-2xl mx-auto">
      <header className="flex items-center justify-between gap-4 mb-8 pt-4">
        <h1 className="text-3xl font-serif tracking-tight text-foreground">Monthly Wrap-up</h1>
        
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="w-[180px] rounded-full bg-card h-12 border-border shadow-sm">
            <Calendar className="w-4 h-4 mr-2 text-primary" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            {months.map(m => (
              <SelectItem key={m.value} value={m.value} className="rounded-xl py-2">{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </header>

      {isLoading ? (
        <div className="bg-card border border-border rounded-3xl p-8 md:p-12 space-y-4">
          <div className="h-6 bg-muted rounded w-3/4 animate-pulse" />
          <div className="h-6 bg-muted rounded w-full animate-pulse" />
          <div className="h-6 bg-muted rounded w-5/6 animate-pulse" />
          <div className="h-6 bg-muted rounded w-1/2 animate-pulse mt-8" />
        </div>
      ) : !reflection?.text ? (
        <div className="text-center py-24 bg-card border border-border rounded-3xl shadow-sm">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-serif text-foreground mb-2">Not enough data yet</h3>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Log more expenses this month to generate a personalized wrap-up.
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#F4F1EA] dark:bg-card border border-[#E8E4D9] dark:border-border rounded-[2rem] p-8 md:p-12 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 text-primary">
            <Sparkles className="w-32 h-32" />
          </div>
          
          <div className="relative z-10">
            <div className="text-sm font-medium text-primary tracking-widest uppercase mb-8">
              {format(new Date(month + "-01"), "MMMM yyyy")} Reflection
            </div>
            
            <div className="prose prose-lg dark:prose-invert prose-p:font-serif prose-p:text-lg prose-p:leading-relaxed prose-p:text-foreground/90 max-w-none">
              {reflection.text.split('\n\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
