import { useGetPersonality } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

export default function Personality() {
  const { data: personality, isLoading } = useGetPersonality();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="h-32 bg-muted rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="h-64 bg-card rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header className="text-center max-w-2xl mx-auto mb-12 mt-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
          <Star className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-serif tracking-tight text-foreground mb-4">
          Your Spending Persona
        </h1>
        {personality?.summary && (
          <p className="text-muted-foreground text-lg leading-relaxed font-light">
            {personality.summary}
          </p>
        )}
      </header>

      {!personality?.types || personality.types.length === 0 ? (
        <div className="text-center py-16 bg-card border border-border rounded-3xl">
          <p className="text-muted-foreground">Keep logging expenses to reveal your personality traits.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personality.types.map((type, i) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.15 }}
              className="bg-card border border-border p-8 rounded-3xl shadow-sm text-center relative overflow-hidden group hover:shadow-md transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="relative z-10">
                <div className="text-6xl mb-6 transform group-hover:scale-110 transition-transform duration-500">
                  {type.emoji}
                </div>
                <h3 className="text-2xl font-serif text-foreground mb-3">
                  {type.name}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {type.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
