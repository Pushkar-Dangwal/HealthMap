import { useEffect } from "react";
import { useLocation } from "wouter";
import { LoginForm } from "@/components/LoginForm";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Redirect to dashboard if user is already logged in
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-primary">HealthMap</h1>
          <p className="mt-2 text-xl text-muted-foreground">
            Login to access the healthcare management system
          </p>
        </div>
        
        <LoginForm />
      </div>
    </div>
  );
}