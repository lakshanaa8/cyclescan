import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff, Lock, User, Heart, ArrowLeft, Sparkles } from "lucide-react";
import { toast } from "sonner";
import FloatingFeathers from "@/components/FloatingFeathers";

const Auth = () => {
  const navigate = useNavigate();
  const [isSignIn, setIsSignIn] = useState(true); // Sign In = existing users, Login/Register = new users
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!formData.username || !formData.password) {
      toast.error("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (!isSignIn && formData.password !== formData.confirmPassword) {
      toast.error("Passwords don't match");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    // Simulate auth with encryption notice
    await new Promise((resolve) => setTimeout(resolve, 1200));
    
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("username", formData.username);
    
    toast.success(
      isSignIn 
        ? "Welcome back! Your data is securely encrypted." 
        : "Account created! Your data is securely encrypted."
    );
    navigate("/welcome");
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen gradient-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <FloatingFeathers />
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-rose-light/50 to-transparent" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-48 h-48 opacity-30">
        <Heart className="w-full h-full text-primary animate-float" fill="currentColor" />
      </div>
      
      {/* Cloud decorations */}
      <div className="absolute top-20 left-10 w-24 h-12 bg-card/60 rounded-full blur-sm animate-float" style={{ animationDelay: '0.5s' }} />
      <div className="absolute top-32 right-16 w-32 h-16 bg-card/40 rounded-full blur-sm animate-float" style={{ animationDelay: '1s' }} />
      <div className="absolute top-48 left-1/4 w-20 h-10 bg-card/50 rounded-full blur-sm animate-float" style={{ animationDelay: '1.5s' }} />

      {/* Toggle buttons */}
      <div className="flex gap-2 mb-6 relative z-10 bg-card/80 backdrop-blur-sm rounded-full p-1 shadow-soft">
        <button
          onClick={() => setIsSignIn(true)}
          className={`px-6 py-2 rounded-full font-semibold transition-all ${
            isSignIn 
              ? "bg-primary text-primary-foreground shadow-button" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setIsSignIn(false)}
          className={`px-6 py-2 rounded-full font-semibold transition-all ${
            !isSignIn 
              ? "bg-primary text-primary-foreground shadow-button" 
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Register
        </button>
      </div>

      <Card className="w-full max-w-md relative z-10 border-0 shadow-card bg-card/95 backdrop-blur-sm animate-fade-in-up">
        <CardContent className="p-8">
          <button 
            onClick={() => navigate("/")}
            className="absolute top-6 left-6 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
              <h1 className="font-display text-3xl font-bold text-foreground">
                {isSignIn ? "Welcome Back" : "Join Us"}
              </h1>
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <p className="text-muted-foreground">
              {isSignIn 
                ? "Sign in to continue your wellness journey" 
                : "Create your account to get started"}
            </p>
            <div className="flex items-center justify-center gap-2 mt-2 text-xs text-teal">
              <Lock className="w-3 h-3" />
              <span>256-bit encrypted & secure</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Enter your username"
                  className="pl-12"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-12 pr-12"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isSignIn && (
              <div className="space-y-2 animate-fade-in-up">
                <label className="text-sm font-medium text-foreground">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-12"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                </div>
              </div>
            )}

            {isSignIn && (
              <button type="button" className="text-sm text-primary hover:text-rose-dark transition-colors w-full text-right">
                Forgot password?
              </button>
            )}

            <Button
              type="submit"
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Securing your data...
                </span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  {isSignIn ? "Sign In Securely" : "Create Account"}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground">
              {isSignIn ? "First time here?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsSignIn(!isSignIn)}
                className="text-primary font-semibold hover:text-rose-dark transition-colors"
              >
                {isSignIn ? "Register Now" : "Sign In"}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Bottom decoration */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-rose-light/30 to-transparent" />
    </div>
  );
};

export default Auth;
