import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, ChevronRight, Sparkles } from "lucide-react";
import logo from "@/assets/logo.jpg";
import FloatingFeathers from "@/components/FloatingFeathers";

const Welcome = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("there");
  const [showVideo, setShowVideo] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { number: 1, title: "Apply Patch", description: "Place the wearable patch on your wrist" },
    { number: 2, title: "Stay Still", description: "Keep your hand steady for accurate reading" },
    { number: 3, title: "Start 60s Scan", description: "Begin your health analysis" },
  ];

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) setUsername(storedUsername);
  }, []);

  return (
    <div className="min-h-screen gradient-background p-4 md:p-8 overflow-hidden relative">
      <FloatingFeathers />
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header with Logo */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-block mb-4">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden shadow-card border-4 border-card mx-auto animate-float">
              <img src={logo} alt="CycleScan Logo" className="w-full h-full object-cover" />
            </div>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-2">
            Welcome, <span className="text-primary">{username}!</span>
          </h1>
          <p className="text-muted-foreground text-lg flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-coral" />
            Your personalized cycle insights await
            <Sparkles className="w-5 h-5 text-coral" />
          </p>
        </div>

        {/* Video Tutorial Card */}
        <Card className="mb-8 overflow-hidden border-0 shadow-card animate-fade-in-up delay-200">
          <CardContent className="p-0">
            <div className="gradient-primary p-6 text-primary-foreground">
              <h2 className="font-display text-2xl font-bold mb-2">Quick Start Guide</h2>
              <p className="opacity-90">Watch this 3-step micro-video to get started</p>
            </div>
            
            <div className="p-6">
              {!showVideo ? (
                <div 
                  className="relative aspect-video bg-rose-light rounded-2xl flex items-center justify-center cursor-pointer group overflow-hidden"
                  onClick={() => setShowVideo(true)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-medium/20 to-coral/20" />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-card shadow-button flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Play className="w-8 h-8 text-primary ml-1" fill="currentColor" />
                    </div>
                    <p className="mt-4 font-semibold text-foreground">Tap to play tutorial</p>
                  </div>
                  {/* Decorative circles */}
                  <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-card/30 blur-lg" />
                  <div className="absolute bottom-8 left-8 w-24 h-24 rounded-full bg-coral/20 blur-xl" />
                </div>
              ) : (
                <div className="aspect-video rounded-2xl overflow-hidden">
                  <video
                    src="/videos/tutorial.mp4"
                    controls
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Steps Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {steps.map((step, index) => (
            <Card 
              key={step.number}
              className={`border-0 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 cursor-pointer animate-fade-in-up`}
              style={{ animationDelay: `${300 + index * 100}ms` }}
              onClick={() => setCurrentStep(index)}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center text-xl font-bold transition-colors duration-300 ${
                  currentStep === index 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-rose-light text-rose-dark"
                }`}>
                  {step.number}
                </div>
                <h3 className="font-display text-lg font-bold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up delay-500">
          <Button
            variant="gradient"
            size="xl"
            onClick={() => navigate("/profile-setup")}
            className="group"
          >
            Complete Your Profile
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
          <Button
            variant="outline"
            size="xl"
            onClick={() => navigate("/scan")}
          >
            Skip to Scan
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
