import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";
import DashboardPage from "@/pages/DashboardPage";
import MapViewPage from "@/pages/MapViewPage";
import SearchHospitalsPage from "@/pages/SearchHospitalsPage";
import ResourceRequestsPage from "@/pages/ResourceRequestsPage";
import PredictionsPage from "@/pages/PredictionsPage";
import FeedbackPage from "@/pages/FeedbackPage";
import LoginPage from "@/pages/LoginPage";
import { UserRole } from "@shared/schema";

function Router() {
  return (
    <Switch>
      {/* Public route */}
      <Route path="/login" component={LoginPage} />
      
      {/* Protected routes */}
      <Route path="/">
        {() => (
          <ProtectedRoute>
            <Layout>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/map">
        {() => (
          <ProtectedRoute>
            <Layout>
              <MapViewPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/search">
        {() => (
          <ProtectedRoute>
            <Layout>
              <SearchHospitalsPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/requests">
        {() => (
          <ProtectedRoute>
            <Layout>
              <ResourceRequestsPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/predictions">
        {() => (
          <ProtectedRoute>
            <Layout>
              <PredictionsPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      <Route path="/feedback">
        {() => (
          <ProtectedRoute requiredRoles={[UserRole.ADMIN]}>
            <Layout>
              <FeedbackPage />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      
      {/* 404 Route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
