import { ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth, useHasRole } from "@/lib/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  // If authentication is still being checked, show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If user is not authenticated, redirect to login
  if (!user) {
    return <Redirect to="/login" />;
  }

  // If specific roles are required, check if user has one of them
  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = useHasRole(requiredRoles);
    
    if (!hasRequiredRole) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h1 className="text-3xl font-bold text-red-500 mb-4">Access Denied</h1>
          <p className="text-lg text-center text-muted-foreground mb-6">
            You don't have the necessary permissions to access this page.
          </p>
          <a href="/" className="text-primary hover:underline">
            Return to Dashboard
          </a>
        </div>
      );
    }
  }

  // User is authenticated and has required role (if specified)
  return <>{children}</>;
}