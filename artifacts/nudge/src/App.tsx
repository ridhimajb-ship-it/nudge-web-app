import { Route, Switch, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@workspace/replit-auth-web";
import { MainLayout } from "@/components/MainLayout";

// Pages
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import LogExpense from "@/pages/LogExpense";
import Journal from "@/pages/Journal";
import Insights from "@/pages/Insights";
import Personality from "@/pages/Personality";
import Reflections from "@/pages/Reflections";
import Challenges from "@/pages/Challenges";
import MonthlyReflection from "@/pages/MonthlyReflection";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType<any>, [key: string]: any }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Landing />;
  }

  return (
    <MainLayout>
      <Component {...rest} />
    </MainLayout>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/">
        {isAuthenticated ? <MainLayout><Dashboard /></MainLayout> : <Landing />}
      </Route>
      <Route path="/log"><ProtectedRoute component={LogExpense} /></Route>
      <Route path="/journal"><ProtectedRoute component={Journal} /></Route>
      <Route path="/insights"><ProtectedRoute component={Insights} /></Route>
      <Route path="/personality"><ProtectedRoute component={Personality} /></Route>
      <Route path="/reflect"><ProtectedRoute component={Reflections} /></Route>
      <Route path="/challenges"><ProtectedRoute component={Challenges} /></Route>
      <Route path="/monthly"><ProtectedRoute component={MonthlyReflection} /></Route>
      
      {/* Catch-all */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
