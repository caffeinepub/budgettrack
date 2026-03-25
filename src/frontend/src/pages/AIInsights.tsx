import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { BrainCircuit, Loader2, Send, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useGetAIInsights } from "../hooks/useQueries";
import {
  useGetAllBudgetGoals,
  useGetAllTransactions,
} from "../hooks/useQueries";
import { buildAIPrompt } from "../utils/categoryHelpers";

const PRESET_PROMPTS = [
  { label: "Analyze my spending patterns", icon: "📊" },
  { label: "How can I save more money?", icon: "💰" },
  { label: "Am I on track with my budget?", icon: "🎯" },
  { label: "Suggest budget optimizations", icon: "⚡" },
];

export default function AIInsights() {
  const [customPrompt, setCustomPrompt] = useState("");
  const [lastResponse, setLastResponse] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);

  const { data: transactions = [] } = useGetAllTransactions();
  const { data: goals = [] } = useGetAllBudgetGoals();
  const aiInsights = useGetAIInsights();

  async function askAI(question: string) {
    if (!question.trim()) return;
    setLastQuestion(question);
    const fullPrompt = buildAIPrompt(transactions, goals, question);
    try {
      const response = await aiInsights.mutateAsync(fullPrompt);
      setLastResponse(response);
    } catch {
      setLastResponse(
        "Sorry, I couldn't get insights right now. Please try again.",
      );
    }
  }

  async function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    await askAI(customPrompt);
    setCustomPrompt("");
  }

  return (
    <div className="space-y-6" data-ocid="ai_insights.page">
      <div>
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          AI Insights
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Get personalized financial advice based on your data
        </p>
      </div>

      {/* Preset Buttons */}
      <Card className="bg-card border-border shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display">
            Quick Insights
          </CardTitle>
          <CardDescription>Click any topic to get AI analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_PROMPTS.map(({ label, icon }) => (
              <Button
                key={label}
                variant="outline"
                className="justify-start gap-2 h-auto py-3 px-4 border-border hover:bg-accent hover:border-primary/50 transition-colors text-left"
                disabled={aiInsights.isPending}
                onClick={() => askAI(label)}
                data-ocid="ai_insights.preset.button"
              >
                <span className="text-base">{icon}</span>
                <span className="text-sm">{label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Prompt */}
      <Card className="bg-card border-border shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-display">
            Ask a Question
          </CardTitle>
          <CardDescription>Ask anything about your finances</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCustomSubmit} className="space-y-3">
            <Textarea
              placeholder="e.g. What are my biggest spending habits? Should I increase my investment contributions?"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="bg-input border-border min-h-[100px] resize-none"
              data-ocid="ai_insights.prompt.textarea"
            />
            <Button
              type="submit"
              disabled={aiInsights.isPending || !customPrompt.trim()}
              className="w-full sm:w-auto"
              data-ocid="ai_insights.submit.primary_button"
            >
              {aiInsights.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" /> Get Insights
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Loading State */}
      <AnimatePresence>
        {aiInsights.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            data-ocid="ai_insights.loading_state"
          >
            <Card className="bg-card border-border border-primary/20 shadow-card">
              <CardContent className="py-8">
                <div className="flex items-center gap-3 justify-center text-muted-foreground">
                  <BrainCircuit className="w-5 h-5 animate-pulse text-primary" />
                  <p className="text-sm">Analyzing your financial data...</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Response */}
      <AnimatePresence>
        {lastResponse && !aiInsights.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            data-ocid="ai_insights.response.card"
          >
            <Card className="bg-card border-border border-primary/30 shadow-card">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <CardTitle className="text-sm font-medium">
                    AI Response
                  </CardTitle>
                </div>
                {lastQuestion && (
                  <CardDescription className="text-xs italic">
                    Re: &quot;{lastQuestion}&quot;
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm prose-invert max-w-none">
                  <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                    {lastResponse}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
