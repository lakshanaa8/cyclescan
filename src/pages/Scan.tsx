import { useState, useEffect, useMemo, useRef } from "react";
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
  Info,
  Droplets,
  Move
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import FloatingFeathers from "@/components/FloatingFeathers";
import { IMU_CONFIG, SCAN_CONFIG } from "@/config/scanConfig";
import { useLiveScan, type FinishedScan } from "@/hooks/useLiveScan";
import type { SensorStatus } from "@/hooks/useFirebaseSensors";
import { calculateEda } from "@/utils/edaCalculator";
import { estimateRmssd } from "@/utils/hrvCalculator";
import { removeFalsePulses } from "@/utils/hrFilter";
import { median } from "@/utils/stats";
import { calculateImu } from "@/utils/imuCalculator";
import type { RescanReason } from "@/utils/scanAnalysis";
import { drawBiosensorChart } from "@/utils/biosensorChart";

const STATUS_TEXT: Record<SensorStatus, string> = {
  "not-configured": "Firebase is not configured",
  error: "Firebase refused access to the sensor data",
  connecting: "Connecting to Firebase...",
  waiting: "Firebase connected – no new readings from the device",
  live: "Firebase connected – receiving live readings",
};

const Scan = () => {
  const navigate = useNavigate();
  const [finished, setFinished] = useState<FinishedScan | null>(null);
  const [retry, setRetry] = useState<RescanReason>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const openResults = ({ result }: FinishedScan) =>
    navigate("/results", { state: { sessionId: result.sessionId, result } });

  const scan = useLiveScan((done) => {
    // Shaken patch or no pulse at all: stay here and ask for another scan.
    if (done.result.flag === "inconclusive") {
      setRetry(done.result.rescanReason);
      if (done.result.rescanReason === "shaken") toast.warning("The patch was shaken too much. Please scan again.");
      scan.reset();
      return;
    }
    setFinished(done);
    if (!done.saved) toast.error("Firebase did not confirm that the result was saved.");
    else if (done.failedWrites) toast.warning(`${done.failedWrites} sensor readings could not be stored.`);
    if (!done.historyLoaded) toast.warning("Earlier scans could not be loaded, so no baseline was used.");
  });
  const { reading, status, samples, startTime, elapsedMs } = scan;
  const scanComplete = scan.isComplete;
  const isScanning = scan.isScanning && !scanComplete;
  const countdown = Math.ceil((SCAN_CONFIG.durationMs - elapsedMs) / 1000);
  const progress = (elapsedMs / SCAN_CONFIG.durationMs) * 100;

  const imu = useMemo(() => calculateImu(samples), [samples]);
  const eda = useMemo(() => calculateEda(samples), [samples]);
  const cleaned = useMemo(() => removeFalsePulses(samples), [samples]);
  const pulses = useMemo(() => cleaned.flatMap((s) => (s.hr === null ? [] : [s.hr])), [cleaned]);
  const rmssd = useMemo(() => estimateRmssd(pulses), [pulses]);
  // While scanning, the middle of the last five good readings hides one-off sensor errors.
  const heartRate = reading && isScanning && pulses.length ? median(pulses.slice(-5)) : reading?.hr;
  const lastMotion = imu.points[imu.points.length - 1];
  const lastMovedAt = imu.points.reduce((last, p) => (p.moving ? p.timestamp : last), 0);
  const motionAlert = isScanning && startTime + elapsedMs - lastMovedAt < IMU_CONFIG.warningHoldMs;
  const noData = isScanning && status !== "live" && elapsedMs > SCAN_CONFIG.staleAfterMs;

  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const cardExplanations: Record<string, string> = {
    hr: "Heart Rate: Beats per minute. Normal resting is 60-100 bpm.",
    rmssd: "RMSSD: Heart rate variability measure, estimated from your heart rate readings. Higher = better stress recovery.",
    temp: "Skin Temperature: Measured at the sensor, so it is lower than core body temperature.",
    gsr: "GSR: Galvanic skin response. Reflects arousal (stress, heat, activity), not PCOS. Shown as the raw sensor reading until calibrated.",
    spo2: "SpO2: Blood oxygen saturation. Recorded for information; it does not affect the flag.",
    imu: "Motion: Hand rotation speed from the gyroscope, after removing its resting offset. Movement can disturb the other sensors.",
  };

  useEffect(() => {
    if (!motionAlert) return;
    toast.warning("Motion detected! Keep your hand still.", {
      id: "motion",
      icon: <AlertTriangle className="w-5 h-5" />,
    });
  }, [motionAlert]);

  useEffect(() => {
    if (canvasRef.current) {
      drawBiosensorChart(canvasRef.current, { samples: cleaned, startTime, edaEvents: eda.events });
    }
  }, [cleaned, startTime, eda]);

  useEffect(() => {
    if (scanComplete) toast.success("Scan finished. Analyzing results...");
  }, [scanComplete]);

  // Same short pause before leaving the page as before.
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => openResults(finished), 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- openResults only wraps navigate
  }, [finished]);

  const beginScan = (message: string) => {
    try {
      scan.start();
      setFinished(null);
      setRetry(null);
      toast.info(message);
    } catch (error) {
      console.error("Could not start the scan:", error);
      toast.error("Cannot start the scan: Firebase is not available.");
    }
  };

  const startScan = () => beginScan("Starting scan. Please remain still.");
  const restartScan = () => beginScan("Scan restarted. Keep your hand still.");

  return (
    <div className="min-h-screen gradient-background p-4 md:p-8 relative">
      <FloatingFeathers />
      <div className="max-w-2xl mx-auto relative z-10">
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

        {/* Device connection */}
        <div className="mb-6 -mt-3 px-4 flex items-center gap-2 text-xs text-muted-foreground" role="status">
          <span className={cn("w-2 h-2 rounded-full", status === "live" ? "bg-teal" : "bg-coral")} />
          {STATUS_TEXT[status]}
        </div>

        {/* Main Scan Visualization - Combined Waveform */}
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
              <p className="text-primary-foreground/80 text-sm mt-1 relative z-10">
                HR Trend • HRV Sparkline • EDA Ticks
              </p>
            </div>

            {/* Combined Waveform Canvas */}
            <div className="p-6">
              <div className="bg-rose-light/30 rounded-xl p-4 relative overflow-hidden">
                <canvas 
                  ref={canvasRef} 
                  width={600} 
                  height={180}
                  className="w-full h-44 rounded-lg"
                />
                {/* Legend */}
                <div className="flex flex-wrap gap-4 mt-4 justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-primary rounded-full" />
                    <span className="text-xs text-muted-foreground">Live HR Trend (BPM)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-0.5 bg-teal/50 rounded-full" />
                    <span className="text-xs text-muted-foreground">HRV Sparkline (est.)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-0.5 h-4 bg-coral rounded-full" />
                    <span className="text-xs text-muted-foreground">EDA Ticks (raw GSR)</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Mini Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {[
            { id: "hr", label: "Heart Rate", value: heartRate?.toFixed(0), unit: "bpm", icon: Heart, color: "primary" },
            { id: "rmssd", label: "RMSSD (est.)", value: rmssd?.toFixed(0), unit: "ms", icon: Activity, color: "teal" },
            { id: "temp", label: "Temp", value: reading?.temp?.toFixed(1), unit: "°C", icon: Thermometer, color: "coral" },
            { id: "gsr", label: "GSR", value: reading?.gsr, unit: "raw", icon: Zap, color: "secondary" },
            { id: "spo2", label: "SpO2", value: reading?.spo2, unit: "%", icon: Droplets, color: "teal" },
            { id: "imu", label: "Motion", value: isScanning && reading ? lastMotion?.magnitude.toFixed(1) : null, unit: "°/s", icon: Move, color: "coral" },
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
                  {vital.value ?? "—"}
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

        {/* No data warning */}
        {noData && (
          <Card className="border-2 border-coral bg-coral/10 mb-6 animate-fade-in-up">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-coral" />
              <div>
                <p className="font-semibold text-coral">No new sensor data</p>
                <p className="text-sm text-muted-foreground">{STATUS_TEXT[status]}. Check that the device is on and touching your skin.</p>
              </div>
            </CardContent>
          </Card>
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

        {/* Rescan needed */}
        {retry && !isScanning && (
          <Card className="border-2 border-primary/30 mb-6 animate-fade-in-up">
            <CardContent className="p-4 flex items-center gap-3">
              <Heart className="w-6 h-6 text-primary" />
              <div>
                <p className="font-semibold">
                  {retry === "shaken" ? "The patch was shaken too much" : "Let's scan once more"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {retry === "shaken"
                    ? "Strong movement disturbed the sensors. Rest your hand on a table and scan again."
                    : "No pulse was detected. Place your finger on the sensor, wait until Heart Rate shows a number, then start."}
                </p>
              </div>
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
            disabled={!finished}
            onClick={() => finished && openResults(finished)}
          >
            {finished ? "View Results" : "Analyzing..."}
          </Button>
        )}
      </div>
    </div>
  );
};

export default Scan;
