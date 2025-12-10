import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Heart, 
  Thermometer, 
  Activity, 
  Zap,
  AlertTriangle,
  RotateCcw,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const Scan = () => {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [progress, setProgress] = useState(0);
  const [motionAlert, setMotionAlert] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  
  // Simulated real-time data
  const [vitals, setVitals] = useState({
    heartRate: 72,
    rmssd: 45,
    temperature: 36.6,
    gsr: 2.4,
  });

  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const cardExplanations: Record<string, string> = {
    hr: "Heart Rate: Beats per minute. Normal resting is 60-100 bpm.",
    rmssd: "RMSSD: Heart rate variability measure. Higher = better stress recovery.",
    temp: "Body Temperature: Core temp can indicate ovulation phase.",
    gsr: "GSR: Galvanic skin response. Reflects emotional/stress states.",
  };

  // Simulate motion detection
  const simulateMotion = useCallback(() => {
    if (Math.random() > 0.95 && isScanning && !scanComplete) {
      setMotionAlert(true);
      toast.warning("Motion detected! Keep your hand still.", {
        icon: <AlertTriangle className="w-5 h-5" />,
      });
    }
  }, [isScanning, scanComplete]);

  // Update vitals during scan
  useEffect(() => {
    if (!isScanning || scanComplete) return;

    const vitalsInterval = setInterval(() => {
      setVitals({
        heartRate: Math.floor(68 + Math.random() * 12),
        rmssd: Math.floor(40 + Math.random() * 20),
        temperature: +(36.4 + Math.random() * 0.5).toFixed(1),
        gsr: +(2.0 + Math.random() * 1.0).toFixed(1),
      });
      simulateMotion();
    }, 1000);

    return () => clearInterval(vitalsInterval);
  }, [isScanning, scanComplete, simulateMotion]);

  // Countdown timer
  useEffect(() => {
    if (!isScanning || countdown === 0 || scanComplete) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setScanComplete(true);
          setIsScanning(false);
          toast.success("Scan complete! Analyzing results...");
          setTimeout(() => navigate("/results"), 1500);
          return 0;
        }
        return prev - 1;
      });
      setProgress((prev) => Math.min(prev + (100 / 60), 100));
    }, 1000);

    return () => clearInterval(timer);
  }, [isScanning, countdown, scanComplete, navigate]);

  const startScan = () => {
    setIsScanning(true);
    setCountdown(60);
    setProgress(0);
    setMotionAlert(false);
    setScanComplete(false);
    toast.info("Starting scan. Please remain still.");
  };

  const restartScan = () => {
    setMotionAlert(false);
    setCountdown(60);
    setProgress(0);
    toast.info("Scan restarted. Keep your hand still.");
  };

  // Waveform bars
  const WaveformBars = ({ count = 20, color = "primary" }: { count?: number; color?: string }) => (
    <div className="flex items-end justify-center gap-1 h-16">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "w-1 rounded-full transition-all duration-150",
            color === "primary" ? "bg-primary" : color === "coral" ? "bg-coral" : "bg-teal"
          )}
          style={{
            height: isScanning 
              ? `${20 + Math.sin(Date.now() / 200 + i * 0.5) * 40 + Math.random() * 20}%`
              : "20%",
            animationDelay: `${i * 50}ms`,
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen gradient-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/welcome")}
            className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center hover:shadow-card transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Live Scan</h1>
            <p className="text-muted-foreground">60-second biosensor analysis</p>
          </div>
        </div>

        {/* Status Strip */}
        <div className={cn(
          "mb-6 py-3 px-4 rounded-xl flex items-center justify-between transition-all",
          scanComplete 
            ? "bg-teal/20 text-teal" 
            : motionAlert 
              ? "bg-coral/20 text-coral"
              : isScanning 
                ? "bg-primary/20 text-primary animate-pulse"
                : "bg-muted text-muted-foreground"
        )}>
          <span className="font-semibold">
            {scanComplete 
              ? "✓ Scan Complete" 
              : motionAlert 
                ? "⚠ Motion Detected" 
                : isScanning 
                  ? "● Scanning..." 
                  : "Ready to Scan"}
          </span>
          {isScanning && !scanComplete && (
            <span className="font-mono font-bold">{countdown}s</span>
          )}
        </div>

        {/* Main Scan Visualization */}
        <Card className="border-0 shadow-card mb-6 overflow-hidden animate-fade-in-up">
          <CardContent className="p-0">
            {/* Gradient Header */}
            <div className="gradient-primary p-6 relative overflow-hidden">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,white,transparent)]" />
              </div>
              <h2 className="font-display text-xl font-bold text-primary-foreground relative z-10">
                Biosensor Waveforms
              </h2>
            </div>

            {/* Waveform Visualization */}
            <div className="p-6 space-y-6">
              {/* PPG Waveform */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">PPG Signal</span>
                  <span className="text-xs text-primary">Photoplethysmography</span>
                </div>
                <div className="bg-rose-light/50 rounded-xl p-4">
                  <WaveformBars count={30} color="primary" />
                </div>
              </div>

              {/* HRV Sparkline */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">HRV Sparkline</span>
                  <span className="text-xs text-teal">Heart Rate Variability</span>
                </div>
                <div className="bg-secondary/50 rounded-xl p-4">
                  <WaveformBars count={25} color="teal" />
                </div>
              </div>

              {/* EDA Ticks */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">EDA Ticks</span>
                  <span className="text-xs text-coral">Electrodermal Activity</span>
                </div>
                <div className="bg-coral/10 rounded-xl p-4">
                  <WaveformBars count={15} color="coral" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Mini Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { id: "hr", label: "Heart Rate", value: vitals.heartRate, unit: "bpm", icon: Heart, color: "primary" },
            { id: "rmssd", label: "RMSSD", value: vitals.rmssd, unit: "ms", icon: Activity, color: "teal" },
            { id: "temp", label: "Temp", value: vitals.temperature, unit: "°C", icon: Thermometer, color: "coral" },
            { id: "gsr", label: "GSR", value: vitals.gsr, unit: "μS", icon: Zap, color: "secondary" },
          ].map((vital) => (
            <Card 
              key={vital.id}
              className={cn(
                "border-0 shadow-soft hover:shadow-card cursor-pointer transition-all relative group",
                selectedCard === vital.id && "ring-2 ring-primary"
              )}
              onClick={() => setSelectedCard(selectedCard === vital.id ? null : vital.id)}
            >
              <CardContent className="p-4 text-center">
                <vital.icon className={cn(
                  "w-5 h-5 mx-auto mb-2",
                  vital.color === "primary" ? "text-primary" :
                  vital.color === "teal" ? "text-teal" :
                  vital.color === "coral" ? "text-coral" : "text-secondary"
                )} />
                <div className={cn(
                  "text-2xl font-bold font-display",
                  isScanning && "animate-pulse"
                )}>
                  {vital.value}
                  <span className="text-xs text-muted-foreground ml-1">{vital.unit}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{vital.label}</p>
                
                {/* Info tooltip */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Info className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Card Explanation */}
        {selectedCard && (
          <div className="mb-6 p-4 bg-card rounded-xl border-2 border-primary/20 animate-fade-in-up">
            <p className="text-sm text-muted-foreground">
              {cardExplanations[selectedCard]}
            </p>
          </div>
        )}

        {/* Countdown Ring */}
        {isScanning && !scanComplete && (
          <div className="flex justify-center mb-6">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-muted"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * progress) / 100}
                  strokeLinecap="round"
                  className="text-primary transition-all duration-1000 animate-pulse-ring"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-display font-bold text-foreground">{countdown}</span>
                <span className="text-sm text-muted-foreground">seconds</span>
              </div>
            </div>
          </div>
        )}

        {/* Motion Alert */}
        {motionAlert && isScanning && (
          <Card className="border-2 border-coral bg-coral/10 mb-6 animate-fade-in-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-coral" />
                <div>
                  <p className="font-semibold text-coral">Keep your hand still!</p>
                  <p className="text-sm text-muted-foreground">Motion may affect accuracy</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={restartScan}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Restart
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Action Button */}
        {!isScanning && !scanComplete && (
          <Button
            variant="gradient"
            size="xl"
            className="w-full animate-fade-in-up"
            onClick={startScan}
          >
            <Heart className="w-5 h-5 animate-heartbeat" />
            Start 60-Second Scan
          </Button>
        )}

        {scanComplete && (
          <Button
            variant="gradient"
            size="xl"
            className="w-full animate-fade-in-up"
            onClick={() => navigate("/results")}
          >
            View Results
          </Button>
        )}
      </div>
    </div>
  );
};

export default Scan;
