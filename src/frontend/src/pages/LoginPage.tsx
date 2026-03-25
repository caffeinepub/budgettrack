import { Button } from "@/components/ui/button";
import {
  Loader2,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display text-3xl font-bold">BudgetTrack</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl font-bold mb-3">
            Your finances,
            <span className="block text-primary">intelligently tracked.</span>
          </h1>
          <p className="text-muted-foreground text-base mb-10">
            Track spending, set budget goals, and get AI-powered insights to
            reach your financial goals.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {[
              { icon: TrendingUp, label: "Expense Tracking" },
              { icon: Target, label: "Budget Goals" },
              { icon: Sparkles, label: "AI Insights" },
              { icon: Shield, label: "Secure & Private" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary border border-border text-sm text-muted-foreground"
              >
                <Icon className="w-3.5 h-3.5 text-primary" />
                {label}
              </div>
            ))}
          </div>

          {/* Login button */}
          <Button
            size="lg"
            className="w-full max-w-xs mx-auto h-12 text-base"
            onClick={() => login()}
            disabled={isLoggingIn}
            data-ocid="login.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in...
              </>
            ) : (
              "Sign In to Continue"
            )}
          </Button>

          <p className="text-xs text-muted-foreground mt-4">
            Secured by Internet Identity — your data stays private
          </p>
        </motion.div>
      </div>
    </div>
  );
}
