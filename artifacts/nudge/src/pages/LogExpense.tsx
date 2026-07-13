import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { useCreateExpense } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
type ExpenseInputCategory = "food" | "coffee" | "shopping" | "entertainment" | "transport" | "education" | "health" | "bills" | "travel" | "other";
type ExpenseInputMood = "happy" | "calm" | "stressed" | "sad" | "bored" | "excited" | "tired";
type ExpenseInputPurchaseReason = "needed_it" | "wanted_it" | "impulse" | "rewarded_myself" | "sale" | "friends" | "stress_relief" | "not_sure";

const CATEGORIES = [
  { id: "food", emoji: "🍜", label: "Food" },
  { id: "coffee", emoji: "☕", label: "Coffee" },
  { id: "shopping", emoji: "🛍️", label: "Shopping" },
  { id: "entertainment", emoji: "🎬", label: "Entertainment" },
  { id: "transport", emoji: "🚗", label: "Transport" },
  { id: "education", emoji: "📚", label: "Education" },
  { id: "health", emoji: "💊", label: "Health" },
  { id: "bills", emoji: "📄", label: "Bills" },
  { id: "travel", emoji: "✈️", label: "Travel" },
  { id: "other", emoji: "🔮", label: "Other" },
];

const MOODS = [
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "calm", emoji: "😌", label: "Calm" },
  { id: "excited", emoji: "🤩", label: "Excited" },
  { id: "bored", emoji: "😐", label: "Bored" },
  { id: "tired", emoji: "😴", label: "Tired" },
  { id: "stressed", emoji: "😤", label: "Stressed" },
  { id: "sad", emoji: "😢", label: "Sad" },
];

const REASONS = [
  { id: "needed_it", label: "Needed it" },
  { id: "wanted_it", label: "Wanted it" },
  { id: "impulse", label: "Impulse buy" },
  { id: "rewarded_myself", label: "Reward for myself" },
  { id: "sale", label: "It was on sale" },
  { id: "friends", label: "With friends" },
  { id: "stress_relief", label: "Stress relief" },
  { id: "not_sure", label: "Not sure" },
];

export default function LogExpense() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createExpense = useCreateExpense();
  
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState<string>("");
  const [mood, setMood] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [note, setNote] = useState("");

  const handleNext = () => {
    if (step === 1) {
      if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
        toast.error("Please enter a valid amount");
        return;
      }
      if (!merchant) {
        toast.error("Please enter a merchant");
        return;
      }
      if (!category) {
        toast.error("Please select a category");
        return;
      }
    }
    if (step === 2 && !mood) {
      toast.error("Please select how you were feeling");
      return;
    }
    if (step === 3 && !reason) {
      toast.error("Please select why you bought this");
      return;
    }
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = () => {
    const today = new Date();
    createExpense.mutate(
      {
        data: {
          amount: Number(amount),
          merchant,
          category: category as ExpenseInputCategory,
          mood: mood as ExpenseInputMood,
          purchaseReason: reason as ExpenseInputPurchaseReason,
          note: note || undefined,
          date: format(today, "yyyy-MM-dd"),
          time: format(today, "HH:mm"),
        }
      },
      {
        onSuccess: () => {
          toast.success("Expense logged to your journal");
          queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
          setLocation("/journal");
        },
        onError: () => {
          toast.error("Failed to save expense");
        }
      }
    );
  };

  const stepVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  return (
    <div className="max-w-xl mx-auto min-h-[80vh] flex flex-col pt-8">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-12 px-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step === i ? "bg-primary text-primary-foreground" : 
                step > i ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > i ? <Check className="w-4 h-4" /> : i}
            </div>
            {i < 4 && (
              <div className={`h-1 flex-1 mx-2 rounded-full transition-colors ${
                step > i ? "bg-primary/30" : "bg-muted"
              }`} />
            )}
          </div>
        ))}
      </div>

      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-2xl font-serif text-foreground">What did you spend?</h2>
                <p className="text-muted-foreground text-sm">The basics first.</p>
              </div>

              <div className="relative flex items-center justify-center mb-8">
                <span className="text-4xl font-serif text-muted-foreground absolute left-8 md:left-24">$</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="text-6xl font-serif tracking-tight text-center bg-transparent border-none outline-none focus:ring-0 w-full placeholder:text-muted"
                  autoFocus
                />
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground block mb-3">Merchant</label>
                  <Input 
                    placeholder="Where did you spend it?" 
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="h-14 rounded-2xl text-lg px-6 bg-card"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground block mb-3">Category</label>
                  <div className="grid grid-cols-5 gap-3">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setCategory(c.id)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                          category === c.id 
                            ? "bg-primary text-primary-foreground shadow-md scale-105" 
                            : "bg-card border border-border hover:bg-muted"
                        }`}
                      >
                        <span className="text-2xl mb-1">{c.emoji}</span>
                        <span className={`text-[10px] font-medium ${category === c.id ? "text-primary-foreground" : "text-muted-foreground"}`}>
                          {c.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2 mb-12">
                <h2 className="text-3xl font-serif text-foreground">How were you feeling?</h2>
                <p className="text-muted-foreground">Your emotional state matters.</p>
              </div>

              <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMood(m.id)}
                    className={`flex flex-col items-center justify-center p-6 rounded-3xl transition-all ${
                      mood === m.id 
                        ? "bg-primary text-primary-foreground shadow-lg scale-105" 
                        : "bg-card border border-border hover:bg-muted"
                    }`}
                  >
                    <span className="text-4xl mb-3">{m.emoji}</span>
                    <span className={`text-sm font-medium ${mood === m.id ? "text-primary-foreground" : "text-foreground"}`}>
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2 mb-12">
                <h2 className="text-3xl font-serif text-foreground">Why did you buy this?</h2>
                <p className="text-muted-foreground">Be honest with yourself.</p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {REASONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setReason(r.id)}
                    className={`px-6 py-4 rounded-full text-sm font-medium transition-all ${
                      reason === r.id 
                        ? "bg-primary text-primary-foreground shadow-md scale-105" 
                        : "bg-card border border-border text-foreground hover:bg-muted"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2 mb-10">
                <h2 className="text-3xl font-serif text-foreground">Any final thoughts?</h2>
                <p className="text-muted-foreground">Leave a note for your future self. (Optional)</p>
              </div>

              <div className="bg-card p-6 rounded-3xl border border-border shadow-sm mb-8">
                <div className="flex justify-between items-center mb-4 pb-4 border-b border-border">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{CATEGORIES.find(c => c.id === category)?.emoji}</span>
                    <div>
                      <div className="font-medium">{merchant}</div>
                      <div className="text-xs text-muted-foreground capitalize">{category} • {format(new Date(), "MMM d")}</div>
                    </div>
                  </div>
                  <div className="text-xl font-serif text-foreground">${Number(amount).toFixed(2)}</div>
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-1.5 bg-muted px-3 py-1 rounded-full text-muted-foreground">
                    <span>{MOODS.find(m => m.id === mood)?.emoji}</span>
                    <span className="capitalize">{mood}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-muted px-3 py-1 rounded-full text-muted-foreground">
                    <span className="capitalize">{REASONS.find(r => r.id === reason)?.label}</span>
                  </div>
                </div>
              </div>

              <Textarea
                placeholder="What else comes to mind?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="min-h-[120px] rounded-3xl p-6 bg-card border-border text-base resize-none focus-visible:ring-primary"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center mt-12 pb-8">
        <Button 
          variant="ghost" 
          size="lg" 
          onClick={handleBack} 
          disabled={step === 1}
          className="rounded-full px-6 hover:bg-muted text-muted-foreground"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </Button>
        
        {step < 4 ? (
          <Button 
            size="lg" 
            onClick={handleNext}
            className="rounded-full px-8 h-14 bg-foreground text-background hover:bg-foreground/90 font-medium"
          >
            Next
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        ) : (
          <Button 
            size="lg" 
            onClick={handleSubmit}
            disabled={createExpense.isPending}
            className="rounded-full px-8 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-md"
          >
            {createExpense.isPending ? "Saving..." : "Save to Journal"}
            {!createExpense.isPending && <Check className="w-5 h-5 ml-2" />}
          </Button>
        )}
      </div>
    </div>
  );
}
