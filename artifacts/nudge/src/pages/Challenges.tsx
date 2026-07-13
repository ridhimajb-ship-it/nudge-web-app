import { useListChallenges, useCompleteChallenge } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Target, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

export default function Challenges() {
  const queryClient = useQueryClient();
  const { data: challenges, isLoading } = useListChallenges();
  const completeChallenge = useCompleteChallenge();

  const handleComplete = (id: number) => {
    completeChallenge.mutate(
      { id },
      {
        onSuccess: () => {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#8A9A5B', '#E8E4D9', '#2C302B']
          });
          queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-card rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Target className="w-4 h-4" />
          Weekly Goals
        </div>
        <h1 className="text-3xl font-serif tracking-tight text-foreground mb-2">
          Gentle Challenges
        </h1>
        <p className="text-muted-foreground text-lg font-light max-w-xl">
          Small, actionable steps to build mindfulness around your spending habits this week.
        </p>
      </header>

      <div className="space-y-4">
        {challenges?.map((challenge, i) => (
          <motion.div
            key={challenge.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-6 rounded-3xl border transition-all ${
              challenge.completed 
                ? "bg-primary/5 border-primary/20 opacity-75" 
                : "bg-card border-border shadow-sm hover:shadow-md"
            }`}
          >
            <div className="flex items-start md:items-center justify-between gap-4 flex-col md:flex-row">
              <div className="flex-1">
                <h3 className={`font-medium text-lg mb-1 ${challenge.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {challenge.title}
                </h3>
                <p className={`text-sm ${challenge.completed ? "text-muted-foreground/70" : "text-muted-foreground"}`}>
                  {challenge.description}
                </p>
              </div>
              
              <Button
                variant={challenge.completed ? "ghost" : "default"}
                className={`shrink-0 rounded-full ${!challenge.completed && "bg-foreground hover:bg-foreground/90 text-background"}`}
                onClick={() => !challenge.completed && handleComplete(challenge.id)}
                disabled={challenge.completed || completeChallenge.isPending}
              >
                {challenge.completed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2 text-primary" />
                    Completed
                  </>
                ) : (
                  "Mark Complete"
                )}
              </Button>
            </div>
          </motion.div>
        ))}
        
        {challenges?.length === 0 && (
          <div className="text-center py-20 bg-card border border-border rounded-3xl">
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-medium text-foreground mb-1">No challenges right now</h3>
            <p className="text-sm text-muted-foreground">Check back next week for new goals.</p>
          </div>
        )}
      </div>
    </div>
  );
}
