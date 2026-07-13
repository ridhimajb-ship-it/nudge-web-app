import { motion } from "framer-motion";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Sparkles, Heart, Brain, PenTool } from "lucide-react";

export default function Landing() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/30 rounded-full blur-[150px] pointer-events-none" />

      <header className="p-6 md:p-8 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-serif italic text-2xl shadow-sm">
            N
          </div>
          <span className="font-serif italic text-2xl tracking-tight text-foreground">Nudge</span>
        </div>
        <Button variant="outline" className="rounded-full px-6 font-medium" onClick={login}>
          Sign in
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6">
            <Sparkles className="w-4 h-4" />
            Not a budgeting app
          </span>
          
          <h1 className="font-serif text-5xl md:text-7xl leading-[1.1] tracking-tight text-foreground mb-6">
            Why did you <br className="hidden md:block" />
            <span className="italic text-primary">spend it?</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg mx-auto font-light leading-relaxed">
            A quiet companion for your spending habits. We don't ask where your money went, we ask how it made you feel.
          </p>

          <Button size="lg" className="rounded-full px-8 h-14 text-lg font-medium shadow-lg hover:shadow-xl transition-all" onClick={login}>
            Start your journal
          </Button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl"
        >
          {[
            {
              icon: PenTool,
              title: "Log the intention",
              desc: "Record what you bought and why you bought it, not just the amount."
            },
            {
              icon: Brain,
              title: "Discover patterns",
              desc: "Gentle AI insights that help you understand your spending personality."
            },
            {
              icon: Heart,
              title: "Reflect gently",
              desc: "Look back on past purchases without judgment or shame."
            }
          ].map((feature, i) => (
            <div key={i} className="bg-card/50 backdrop-blur-sm border border-border p-6 rounded-3xl text-left shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
