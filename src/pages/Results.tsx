import { useState } from "react";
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
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

const Results = () => {
  const navigate = useNavigate();
  const [selectedHormone, setSelectedHormone] = useState<string | null>(null);

  // Mock results data
  const results = {
    ovulationConfidence: 78,
    cycleDay: 14,
    cyclePhase: "Ovulatory",
    pmsFlag: false,
    pcosFlag: true,
    hormones: {
      fsh: { value: 8.2, unit: "mIU/mL", status: "normal" },
      lh: { value: 25.4, unit: "mIU/mL", status: "elevated" },
      progesterone: { value: 1.2, unit: "ng/mL", status: "normal" },
    },
    vitals: {
      avgHR: 74,
      hrv: 48,
      temp: 36.7,
    },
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

  // Generate sinusoidal data points for hormone graph
  const generateHormoneData = (phase: number, amplitude: number) => {
    const points = [];
    for (let i = 0; i <= 28; i++) {
      const value = amplitude * Math.sin((i - phase) * Math.PI / 14) + 50;
      points.push({ day: i, value: Math.max(10, Math.min(90, value)) });
    }
    return points;
  };

  const fshData = generateHormoneData(7, 30);
  const lhData = generateHormoneData(14, 45);
  const progesteroneData = generateHormoneData(21, 35);

  const HormoneGraph = () => (
    <div className="relative h-48 w-full mt-4">
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground">
        <span>High</span>
        <span>Mid</span>
        <span>Low</span>
      </div>
      
      {/* Graph area */}
      <div className="ml-10 h-full relative bg-rose-light/30 rounded-xl overflow-hidden">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between py-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="border-t border-border/50" />
          ))}
        </div>
        
        {/* Current day indicator */}
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-primary z-10"
          style={{ left: `${(results.cycleDay / 28) * 100}%` }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary" />
        </div>

        {/* Hormone lines (simplified SVG paths) */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          {/* FSH - Pink */}
          <path
            d={`M ${fshData.map((p, i) => `${(i / 28) * 100}%,${100 - p.value}%`).join(' L ')}`}
            fill="none"
            stroke="hsl(345, 65%, 65%)"
            strokeWidth="2"
            className="opacity-70"
          />
          {/* LH - Coral */}
          <path
            d={`M ${lhData.map((p, i) => `${(i / 28) * 100}%,${100 - p.value}%`).join(' L ')}`}
            fill="none"
            stroke="hsl(15, 75%, 70%)"
            strokeWidth="2"
            className="opacity-70"
          />
          {/* Progesterone - Teal */}
          <path
            d={`M ${progesteroneData.map((p, i) => `${(i / 28) * 100}%,${100 - p.value}%`).join(' L ')}`}
            fill="none"
            stroke="hsl(175, 50%, 55%)"
            strokeWidth="2"
            className="opacity-70"
          />
        </svg>
      </div>

      {/* X-axis labels */}
      <div className="ml-10 mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Day 1</span>
        <span>Day 14</span>
        <span>Day 28</span>
      </div>

      {/* Legend */}
      <div className="ml-10 mt-3 flex gap-4 flex-wrap">
        {[
          { label: "FSH", color: "bg-primary" },
          { label: "LH", color: "bg-coral" },
          { label: "Progesterone", color: "bg-teal" },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => setSelectedHormone(selectedHormone === item.label.toLowerCase() ? null : item.label.toLowerCase())}
            className={cn(
              "flex items-center gap-2 text-sm transition-all",
              selectedHormone === item.label.toLowerCase() && "font-bold"
            )}
          >
            <div className={cn("w-3 h-3 rounded-full", item.color)} />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );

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
    <div className="min-h-screen gradient-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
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
            <Button variant="outline" size="icon">
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>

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
              // Download functionality would go here
              toast.success("Report downloaded!");
            }}
          >
            <Download className="w-5 h-5" />
            Download Full Report
          </Button>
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

// Import toast
import { toast } from "sonner";
import { Activity } from "lucide-react";

export default Results;
