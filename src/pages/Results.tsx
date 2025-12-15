import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Calendar,
  ChevronRight,
  Info,
  Activity,
  Flag
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import FloatingFeathers from "@/components/FloatingFeathers";

type FlagType = "green" | "yellow" | "red";

const Results = () => {
  const navigate = useNavigate();
  const [selectedHormone, setSelectedHormone] = useState<string | null>(null);
  const [currentFlag, setCurrentFlag] = useState<FlagType>("green");

  // Demo flag rotation: green → yellow → red → green...
  useEffect(() => {
    const visitCount = parseInt(localStorage.getItem("scanVisitCount") || "0");
    const flags: FlagType[] = ["green", "yellow", "red"];
    const flagIndex = visitCount % 3;
    setCurrentFlag(flags[flagIndex]);
    localStorage.setItem("scanVisitCount", String(visitCount + 1));
  }, []);

  // Science-based biosensor readings based on flag
  const getBiosensorData = (flag: FlagType) => {
    switch (flag) {
      case "green":
        return {
          hrv: 65, // Normal HRV
          gsr: 2.5, // Normal GSR
          ppg: 75, // Medium-High PPG (Follicular/Ovulatory)
          imu: 0.3, // Low IMU
          pmsFlag: true, // Mild PMS
          pcosFlag: false,
        };
      case "yellow":
        return {
          hrv: 42, // Low HRV
          gsr: 4.2, // Moderately High GSR
          ppg: 55, // Medium PPG
          imu: 0.5, // Low-Medium IMU
          pmsFlag: true, // Moderate PMS
          pcosFlag: true, // Mild PCOS marker
        };
      case "red":
        return {
          hrv: 28, // Very Low HRV (long-term low)
          gsr: 6.8, // High baseline GSR
          ppg: 35, // Low PPG
          imu: 0.4, // Low IMU
          pmsFlag: false,
          pcosFlag: true, // Strong PCOS marker
        };
    }
  };

  const biosensorData = getBiosensorData(currentFlag);

  // Mock results data with dynamic biosensor values
  const results = {
    ovulationConfidence: currentFlag === "green" ? 78 : currentFlag === "yellow" ? 55 : 32,
    cycleDay: 14,
    cyclePhase: currentFlag === "green" ? "Ovulatory" : currentFlag === "yellow" ? "Follicular" : "Luteal",
    pmsFlag: biosensorData.pmsFlag,
    pcosFlag: biosensorData.pcosFlag,
    hormones: {
      fsh: { value: 8.2, unit: "mIU/mL", status: "normal" },
      lh: { value: currentFlag === "red" ? 32.1 : 25.4, unit: "mIU/mL", status: currentFlag === "red" ? "elevated" : "normal" },
      progesterone: { value: 1.2, unit: "ng/mL", status: "normal" },
    },
    vitals: {
      avgHR: 74,
      hrv: biosensorData.hrv,
      temp: 36.7,
      gsr: biosensorData.gsr,
      ppg: biosensorData.ppg,
      imu: biosensorData.imu,
    },
  };

  const flagInfo = {
    green: { label: "Mild PMS", color: "bg-green-500", textColor: "text-green-700", bgColor: "bg-green-100", borderColor: "border-green-400" },
    yellow: { label: "Moderate PMS / Mild PCOS", color: "bg-yellow-500", textColor: "text-yellow-700", bgColor: "bg-yellow-100", borderColor: "border-yellow-400" },
    red: { label: "Strong PCOS Markers", color: "bg-red-500", textColor: "text-red-700", bgColor: "bg-red-100", borderColor: "border-red-400" },
  };

  const cyclePhases = [
    { name: "Menstrual", days: "1-5", color: "bg-coral" },
    { name: "Follicular", days: "6-13", color: "bg-rose-medium" },
    { name: "Ovulatory", days: "14-16", color: "bg-primary", active: true },
    { name: "Luteal", days: "17-28", color: "bg-teal" },
  ];

  const hormoneExplanations: Record<string, string> = {
    fsh: "FSH (Follicle Stimulating Hormone) stimulates egg development. Levels rise before ovulation.",
    lh: "LH (Luteinizing Hormone) triggers ovulation. A surge indicates you're most fertile.",
    progesterone: "Progesterone prepares the uterus for pregnancy. Rises after ovulation.",
  };

  // Generate sinusoidal data points for hormone graph based on biosensor readings
  const generateHormoneData = (phase: number, amplitude: number, baseValue: number) => {
    const points = [];
    for (let i = 0; i <= 28; i++) {
      // Use biosensor-influenced sinusoidal curve
      const sineValue = Math.sin((i - phase) * Math.PI / 14);
      const value = baseValue + (amplitude * sineValue);
      points.push({ day: i, value: Math.max(5, Math.min(95, value)) });
    }
    return points;
  };

  // FSH curve - influenced by PPG readings (Pink)
  const fshAmplitude = 25 + (biosensorData.ppg / 10);
  const fshData = generateHormoneData(7, fshAmplitude, 45);
  
  // LH curve - influenced by HRV (Orange)
  const lhAmplitude = 35 + (100 - biosensorData.hrv) / 5;
  const lhData = generateHormoneData(14, lhAmplitude, 40);
  
  // Progesterone curve - influenced by GSR (Blue)
  const progesteroneAmplitude = 30 + biosensorData.gsr * 2;
  const progesteroneData = generateHormoneData(21, progesteroneAmplitude, 35);

  const downloadReport = () => {
    // Create report content
    const username = localStorage.getItem("username") || "User";
    const reportDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const reportContent = `
╔══════════════════════════════════════════════════════════════╗
║                    MENSTRUAL HEALTH REPORT                   ║
║                      Wellness Scan Results                   ║
╚══════════════════════════════════════════════════════════════╝

Patient: ${username}
Report Date: ${reportDate}
Scan Duration: 60 seconds

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 OVULATION CONFIDENCE
────────────────────────
Score: ${results.ovulationConfidence}%
Status: Based on biosensor readings, you're likely in your fertile window.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📅 CYCLE INFORMATION
────────────────────
Current Day: Day ${results.cycleDay}
Current Phase: ${results.cyclePhase}

Cycle Phases:
  • Menstrual (Days 1-5)
  • Follicular (Days 6-13)
  • Ovulatory (Days 14-16) ← Current
  • Luteal (Days 17-28)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧬 HORMONE LEVELS
─────────────────
FSH (Follicle Stimulating Hormone)
  Value: ${results.hormones.fsh.value} ${results.hormones.fsh.unit}
  Status: ${results.hormones.fsh.status.toUpperCase()}
  Note: Stimulates egg development, rises before ovulation

LH (Luteinizing Hormone)
  Value: ${results.hormones.lh.value} ${results.hormones.lh.unit}
  Status: ${results.hormones.lh.status.toUpperCase()}
  Note: Triggers ovulation, surge indicates peak fertility

Progesterone
  Value: ${results.hormones.progesterone.value} ${results.hormones.progesterone.unit}
  Status: ${results.hormones.progesterone.status.toUpperCase()}
  Note: Prepares uterus for pregnancy, rises after ovulation

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💓 VITAL SIGNS
──────────────
Average Heart Rate: ${results.vitals.avgHR} bpm
Heart Rate Variability (HRV): ${results.vitals.hrv} ms
Body Temperature: ${results.vitals.temp}°C

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ HEALTH INDICATORS
────────────────────
PMS Markers: ${results.pmsFlag ? "⚠️ DETECTED - Elevated stress markers. Consider relaxation techniques." : "✅ None detected at this time."}

PCOS Markers: ${results.pcosFlag ? "⚠️ DETECTED - Patterns suggest elevated LH:FSH ratio. Please consult your doctor for evaluation." : "✅ No PCOS-related patterns detected."}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 RECOMMENDATIONS
──────────────────
${results.pcosFlag ? "• Schedule a consultation with your gynecologist for PCOS evaluation\n• Consider tracking symptoms daily for better pattern recognition" : ""}
${results.pmsFlag ? "• Practice stress-reduction techniques like meditation\n• Ensure adequate sleep and hydration" : ""}
• Continue regular cycle tracking
• Maintain a balanced diet rich in nutrients
• Stay physically active with moderate exercise
• Monitor any unusual symptoms and report to healthcare provider

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DISCLAIMER: This report is for informational purposes only and 
should not replace professional medical advice. Please consult 
your healthcare provider for proper diagnosis and treatment.

Generated by Wellness Scan App
© ${new Date().getFullYear()} All Rights Reserved
    `.trim();

    // Create and download the file
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wellness-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Report downloaded successfully!");
  };

  const shareReport = async () => {
    const shareData = {
      title: 'Wellness Scan Results',
      text: `My cycle scan shows ${results.ovulationConfidence}% ovulation confidence. Currently on Day ${results.cycleDay} (${results.cyclePhase} phase).`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success("Shared successfully!");
      } catch (err) {
        toast.info("Share cancelled");
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(shareData.text);
      toast.success("Results copied to clipboard!");
    }
  };

  const HormoneGraph = () => {
    // Create smooth sinusoidal SVG path
    const createSmoothPath = (data: Array<{ day: number; value: number }>, width: number, height: number) => {
      const points = data.map((p, i) => ({
        x: (i / 28) * width,
        y: height - (p.value / 100) * height
      }));
      
      if (points.length < 2) return '';
      
      let path = `M ${points[0].x} ${points[0].y}`;
      
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i === 0 ? i : i - 1];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
        
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        
        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
      }
      
      return path;
    };

    const graphWidth = 280;
    const graphHeight = 140;

    return (
      <div className="relative h-56 w-full mt-4">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-40 flex flex-col justify-between text-xs text-muted-foreground">
          <span>High</span>
          <span>Mid</span>
          <span>Low</span>
        </div>
        
        {/* Graph area */}
        <div className="ml-10 h-40 relative bg-gradient-to-br from-rose-light/40 to-cream/60 rounded-xl overflow-hidden border border-rose-medium/20">
          {/* Grid lines */}
          <div className="absolute inset-0">
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className="absolute w-full border-t border-border/30" 
                style={{ top: `${i * 33.3}%` }}
              />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="absolute h-full border-l border-border/20" 
                style={{ left: `${i * 25}%` }}
              />
            ))}
          </div>
          
          {/* Current day indicator */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-foreground/60 z-10"
            style={{ left: `${(results.cycleDay / 28) * 100}%` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-foreground shadow-lg" />
          </div>

          {/* Hormone sinusoidal curves */}
          <svg 
            className="absolute inset-0 w-full h-full" 
            viewBox={`0 0 ${graphWidth} ${graphHeight}`}
            preserveAspectRatio="none"
          >
            {/* FSH - Pink */}
            <path
              d={createSmoothPath(fshData, graphWidth, graphHeight)}
              fill="none"
              stroke="hsl(330, 70%, 60%)"
              strokeWidth="3"
              strokeLinecap="round"
              className="drop-shadow-sm"
            />
            {/* LH - Orange */}
            <path
              d={createSmoothPath(lhData, graphWidth, graphHeight)}
              fill="none"
              stroke="hsl(25, 90%, 55%)"
              strokeWidth="3"
              strokeLinecap="round"
              className="drop-shadow-sm"
            />
            {/* Progesterone - Blue */}
            <path
              d={createSmoothPath(progesteroneData, graphWidth, graphHeight)}
              fill="none"
              stroke="hsl(210, 70%, 55%)"
              strokeWidth="3"
              strokeLinecap="round"
              className="drop-shadow-sm"
            />
          </svg>
        </div>

        {/* X-axis labels */}
        <div className="ml-10 mt-2 flex justify-between text-xs text-muted-foreground">
          <span>Day 1</span>
          <span>Day 7</span>
          <span>Day 14</span>
          <span>Day 21</span>
          <span>Day 28</span>
        </div>

        {/* Legend with colors matching graph */}
        <div className="ml-10 mt-3 flex gap-4 flex-wrap">
          {[
            { label: "FSH", color: "bg-pink-400", hue: "hsl(330, 70%, 60%)" },
            { label: "LH", color: "bg-orange-400", hue: "hsl(25, 90%, 55%)" },
            { label: "Progesterone", color: "bg-blue-400", hue: "hsl(210, 70%, 55%)" },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => setSelectedHormone(selectedHormone === item.label.toLowerCase() ? null : item.label.toLowerCase())}
              className={cn(
                "flex items-center gap-2 text-sm transition-all hover:scale-105",
                selectedHormone === item.label.toLowerCase() && "font-bold"
              )}
            >
              <div 
                className="w-4 h-4 rounded-full shadow-sm" 
                style={{ backgroundColor: item.hue }}
              />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Cycle donut chart
  const CycleDonut = () => {
    const segments = cyclePhases.map((phase, index) => {
      const startAngle = (index / 4) * 360 - 90;
      const endAngle = ((index + 1) / 4) * 360 - 90;
      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
      
      const startX = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
      const startY = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
      const endX = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
      const endY = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);
      
      return { ...phase, path: `M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArc} 1 ${endX} ${endY} Z` };
    });

    const currentAngle = ((results.cycleDay / 28) * 360) - 90;
    const indicatorX = 50 + 35 * Math.cos((currentAngle * Math.PI) / 180);
    const indicatorY = 50 + 35 * Math.sin((currentAngle * Math.PI) / 180);

    return (
      <div className="relative w-48 h-48 mx-auto">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {segments.map((segment, i) => (
            <path
              key={i}
              d={segment.path}
              className={cn(
                segment.color.replace("bg-", "fill-"),
                segment.active ? "opacity-100" : "opacity-40"
              )}
              style={{ 
                fill: segment.active 
                  ? "hsl(345, 65%, 65%)" 
                  : i === 0 ? "hsl(15, 75%, 70%)" 
                  : i === 1 ? "hsl(345, 65%, 75%)"
                  : i === 3 ? "hsl(175, 50%, 55%)" 
                  : "hsl(345, 65%, 65%)"
              }}
            />
          ))}
          {/* Center hole */}
          <circle cx="50" cy="50" r="25" fill="hsl(var(--card))" />
          {/* Current day indicator */}
          <circle cx={indicatorX} cy={indicatorY} r="4" fill="hsl(var(--foreground))" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-display font-bold">Day {results.cycleDay}</span>
          <span className="text-sm text-muted-foreground">{results.cyclePhase}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen gradient-background p-4 md:p-8 relative">
      <FloatingFeathers />
      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/scan")}
              className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center hover:shadow-card transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Scan Results</h1>
              <p className="text-muted-foreground">Your personalized cycle insights</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={shareReport}>
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={downloadReport}>
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Health Flag Indicator */}
        <Card className={cn(
          "border-2 shadow-card mb-6 overflow-hidden animate-fade-in-up",
          flagInfo[currentFlag].borderColor,
          flagInfo[currentFlag].bgColor
        )}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center shadow-lg animate-pulse-ring",
                  flagInfo[currentFlag].color
                )}>
                  <Flag className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className={cn("font-display text-xl font-bold", flagInfo[currentFlag].textColor)}>
                    {currentFlag.toUpperCase()} FLAG
                  </h2>
                  <p className={cn("text-sm font-medium", flagInfo[currentFlag].textColor)}>
                    {flagInfo[currentFlag].label}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground mb-1">Biosensor Analysis</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="px-2 py-1 bg-white/60 rounded">HRV: {results.vitals.hrv}ms</div>
                  <div className="px-2 py-1 bg-white/60 rounded">GSR: {results.vitals.gsr}μS</div>
                  <div className="px-2 py-1 bg-white/60 rounded">PPG: {results.vitals.ppg}%</div>
                  <div className="px-2 py-1 bg-white/60 rounded">IMU: {results.vitals.imu}g</div>
                </div>
              </div>
            </div>
            
            {/* Science Explanation */}
            <div className="mt-4 p-3 bg-white/50 rounded-xl text-xs text-muted-foreground">
              {currentFlag === "green" && "Normal HRV + Moderate GSR + Low IMU = Mild PMS indicators"}
              {currentFlag === "yellow" && "Low HRV + High GSR + Low IMU = Moderate PMS / Possible mild PCOS markers"}
              {currentFlag === "red" && "Long-term low HRV + Low PPG + High baseline GSR = Strong PCOS markers detected"}
            </div>
          </CardContent>
        </Card>

        {/* Ovulation Confidence */}
        <Card className="border-0 shadow-card mb-6 overflow-hidden animate-fade-in-up">
          <CardContent className="p-0">
            <div className="gradient-primary p-6 text-center">
              <h2 className="font-display text-xl font-bold text-primary-foreground mb-2">
                Ovulation Confidence
              </h2>
              <div className="text-5xl font-display font-bold text-primary-foreground mb-2">
                {results.ovulationConfidence}%
              </div>
              <p className="text-primary-foreground/80">
                Based on your biosensor readings, you're likely in your fertile window.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Cycle Wheel & Flags */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Cycle Donut */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Cycle Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CycleDonut />
              <div className="mt-4 grid grid-cols-2 gap-2">
                {cyclePhases.map((phase) => (
                  <div 
                    key={phase.name}
                    className={cn(
                      "flex items-center gap-2 text-sm p-2 rounded-lg",
                      phase.active && "bg-primary/10"
                    )}
                  >
                    <div className={cn("w-3 h-3 rounded-full", phase.color)} 
                      style={{ 
                        backgroundColor: phase.name === "Menstrual" ? "hsl(15, 75%, 70%)" 
                          : phase.name === "Follicular" ? "hsl(345, 65%, 75%)"
                          : phase.name === "Ovulatory" ? "hsl(345, 65%, 65%)" 
                          : "hsl(175, 50%, 55%)"
                      }}
                    />
                    <span className={phase.active ? "font-semibold" : "text-muted-foreground"}>
                      {phase.name}
                    </span>
                    <span className="text-xs text-muted-foreground ml-auto">{phase.days}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Health Flags */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-teal" />
                Health Indicators
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* PMS Flag */}
              <div className={cn(
                "p-4 rounded-xl border-2 flex items-start gap-3",
                results.pmsFlag 
                  ? "border-coral bg-coral/10" 
                  : "border-teal bg-teal/10"
              )}>
                {results.pmsFlag ? (
                  <AlertCircle className="w-6 h-6 text-coral flex-shrink-0" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-teal flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold">PMS Indicators</p>
                  <p className="text-sm text-muted-foreground">
                    {results.pmsFlag 
                      ? "Elevated stress markers detected. Consider relaxation techniques."
                      : "No significant PMS indicators detected at this time."}
                  </p>
                </div>
              </div>

              {/* PCOS Flag */}
              <div className={cn(
                "p-4 rounded-xl border-2 flex items-start gap-3",
                results.pcosFlag 
                  ? "border-coral bg-coral/10" 
                  : "border-teal bg-teal/10"
              )}>
                {results.pcosFlag ? (
                  <AlertCircle className="w-6 h-6 text-coral flex-shrink-0" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-teal flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold">PCOS Markers</p>
                  <p className="text-sm text-muted-foreground">
                    {results.pcosFlag 
                      ? "Some patterns suggest elevated LH:FSH ratio. Consult your doctor for evaluation."
                      : "No PCOS-related patterns detected in this scan."}
                  </p>
                </div>
              </div>

              {/* Vitals Summary */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="text-center p-3 bg-muted rounded-xl">
                  <div className="text-lg font-bold">{results.vitals.avgHR}</div>
                  <div className="text-xs text-muted-foreground">Avg HR</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-xl">
                  <div className="text-lg font-bold">{results.vitals.hrv}</div>
                  <div className="text-xs text-muted-foreground">HRV</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-xl">
                  <div className="text-lg font-bold">{results.vitals.temp}°</div>
                  <div className="text-xs text-muted-foreground">Temp</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hormone Graph */}
        <Card className="border-0 shadow-card mb-6 animate-fade-in-up delay-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-coral" />
              Hormone Patterns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <HormoneGraph />
            
            {/* Hormone explanation */}
            {selectedHormone && (
              <div className="mt-4 p-4 bg-muted rounded-xl animate-fade-in-up">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-primary mt-0.5" />
                  <p className="text-sm text-muted-foreground">
                    {hormoneExplanations[selectedHormone]}
                  </p>
                </div>
              </div>
            )}

            {/* Hormone values */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              {Object.entries(results.hormones).map(([key, data]) => (
                <div 
                  key={key}
                  className={cn(
                    "p-3 rounded-xl border-2 text-center cursor-pointer transition-all",
                    selectedHormone === key 
                      ? "border-primary bg-primary/10" 
                      : "border-input hover:border-primary/50"
                  )}
                  onClick={() => setSelectedHormone(selectedHormone === key ? null : key)}
                >
                  <div className="text-xs text-muted-foreground uppercase mb-1">{key}</div>
                  <div className="text-lg font-bold">{data.value}</div>
                  <div className="text-xs text-muted-foreground">{data.unit}</div>
                  <div className={cn(
                    "text-xs mt-1 font-medium",
                    data.status === "normal" ? "text-teal" : "text-coral"
                  )}>
                    {data.status}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-400">
          <Button
            variant="gradient"
            size="lg"
            className="flex-1 group"
            onClick={() => {
              // Pass biosensor data along with flag
              navigate("/next-actions", { 
                state: { 
                  flag: currentFlag,
                  biosensorData: results.vitals
                } 
              });
            }}
          >
            <ChevronRight className="w-5 h-5" />
            View Next Actions
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={downloadReport}
          >
            <Download className="w-5 h-5" />
            Download Report
          </Button>
        </div>
        
        {/* Secondary Actions */}
        <div className="flex gap-4 mt-4 animate-fade-in-up delay-500">
          <Button
            variant="outline"
            size="lg"
            className="flex-1 group"
            onClick={() => navigate("/scan")}
          >
            New Scan
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Results;
