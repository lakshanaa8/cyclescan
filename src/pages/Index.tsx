import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, Sparkles, ArrowRight } from "lucide-react";
import logo from "@/assets/logo.jpg";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-rose-light/40 to-transparent" />
      
      {/* Floating decorative circles */}
      <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-primary/10 blur-3xl animate-float" />
      <div className="absolute bottom-32 right-10 w-48 h-48 rounded-full bg-coral/10 blur-3xl animate-float delay-500" />
      <div className="absolute top-1/3 right-20 w-24 h-24 rounded-full bg-teal/10 blur-2xl animate-float delay-300" />
      
      {/* Main content */}
      <div className="relative z-10 text-center max-w-lg mx-auto animate-fade-in-up">
        {/* Logo */}
        <div className="mb-8 relative">
          <div className="w-36 h-36 md:w-44 md:h-44 rounded-full overflow-hidden shadow-card border-4 border-card mx-auto animate-float">
            <img src={logo} alt="CycleScan" className="w-full h-full object-cover" />
          </div>
          {/* Decorative ring */}
          <div className="absolute inset-0 w-36 h-36 md:w-44 md:h-44 mx-auto rounded-full border-4 border-primary/20 animate-pulse-ring" />
        </div>

        {/* App name */}
        <h1 className="font-display text-5xl md:text-6xl font-bold text-foreground mb-4">
          Cycle<span className="text-primary">Scan</span>
        </h1>
        
        {/* Tagline */}
        <p className="text-lg md:text-xl text-muted-foreground mb-2 flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5 text-coral" />
          Your Personal Menstrual Health Companion
          <Sparkles className="w-5 h-5 text-coral" />
        </p>
        
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          60-second wearable patch scans for PCOS, PMS detection, and personalized cycle insights
        </p>

        {/* Features pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {["PCOS Detection", "PMS Tracking", "Cycle Insights", "Hormone Analysis"].map((feature) => (
            <span 
              key={feature}
              className="px-4 py-2 rounded-full bg-card shadow-soft text-sm font-medium text-foreground"
            >
              {feature}
            </span>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="gradient"
            size="xl"
            onClick={() => navigate("/auth")}
            className="group"
          >
            <Heart className="w-5 h-5 animate-heartbeat" />
            Get Started
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
          <Button
            variant="outline"
            size="xl"
            onClick={() => navigate("/auth")}
          >
            Sign In
          </Button>
        </div>
      </div>

      {/* Bottom wave decoration */}
      <div className="absolute bottom-0 left-0 w-full">
        <svg viewBox="0 0 1440 120" className="w-full h-auto fill-rose-light/30">
          <path d="M0,64 C480,128 960,0 1440,64 L1440,120 L0,120 Z" />
        </svg>
      </div>
    </div>
  );
};

export default Index;
