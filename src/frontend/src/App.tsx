import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Layout from "./components/Layout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AIInsights from "./pages/AIInsights";
import BudgetGoals from "./pages/BudgetGoals";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import Transactions from "./pages/Transactions";

// Root route with auth guard
function AuthGuard() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!identity) {
    return <LoginPage />;
  }

  return <Outlet />;
}

const rootRoute = createRootRoute({
  component: AuthGuard,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: Layout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/",
  component: Dashboard,
});

const transactionsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/transactions",
  component: Transactions,
});

const budgetGoalsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/budget-goals",
  component: BudgetGoals,
});

const aiInsightsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/ai-insights",
  component: AIInsights,
});

const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    dashboardRoute,
    transactionsRoute,
    budgetGoalsRoute,
    aiInsightsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" theme="dark" richColors />
    </>
  );
}
