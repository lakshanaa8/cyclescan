import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Flag
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import FloatingFeathers from "@/components/FloatingFeathers";

import { useScanResult } from "@/hooks/useScanResult";
import SalivaHormoneSection from "@/components/saliva/SalivaHormoneSection";
import { useSalivaTests } from "@/hooks/useSalivaTests";
import { HORMONES, readingsOf } from "@/utils/salivaTests";
import { round } from "@/utils/stats";

const NO_DATA = "—";

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { scan, loading, failed } = useScanResult(location.state?.sessionId, location.state?.result);

  const saliva = useSalivaTests();

  const currentFlag = scan?.flag ?? "inconclusive";
  const flagExplanation = scan?.flagExplanation
    ?? (loading ? "Loading your scan from Firebase..."
      : failed ? "Could not load your scans from Firebase. Check your connection."
      : "No completed scan found. Start a 60-second scan first.");
  const show = (value: number | null | undefined, digits = 1) => round(value ?? null, digits) ?? NO_DATA;

  const results = {
    pmsFlag: currentFlag === "green" || currentFlag === "yellow",
    pcosFlag: currentFlag === "yellow" || currentFlag === "red",
    vitals: {
      avgHR: show(scan?.heartRateAverage, 0),
      hrv: show(scan?.rmssd ?? scan?.rmssdEstimate, 0),
      temp: show(scan?.temperatureAverage),
      gsr: show(scan?.meanGSR, 0),
      spo2: show(scan?.spo2Average, 0),
      imu: show(scan?.movementIndex),
    },
  };

  const pmsText = currentFlag === "inconclusive"
    ? "Complete a scan to see this."
    : currentFlag === "yellow"
      ? "Elevated stress markers detected. Consider relaxation techniques."
      : results.pmsFlag
        ? "Mild PMS indicator only. Keep tracking your symptoms."
        : "See the PCOS-associated markers below.";
  const pcosText = currentFlag === "inconclusive"
    ? "Complete a scan to see this."
    : results.pcosFlag
      ? "Some patterns may be associated with PCOS. This is not a diagnosis. Consult your doctor for evaluation."
      : "No PCOS-related patterns detected in this scan.";

  const flagInfo = {
    green: { label: "Mild PMS", color: "bg-green-500", textColor: "text-green-700", bgColor: "bg-green-100", borderColor: "border-green-400" },
    yellow: { label: "Moderate PMS / Mild PCOS", color: "bg-yellow-500", textColor: "text-yellow-700", bgColor: "bg-yellow-100", borderColor: "border-yellow-400" },
    red: { label: "Strong PCOS Markers", color: "bg-red-500", textColor: "text-red-700", bgColor: "bg-red-100", borderColor: "border-red-400" },
    inconclusive: { label: "Start a 60-second scan", color: "bg-muted-foreground", textColor: "text-foreground", bgColor: "bg-muted", borderColor: "border-input" },
  };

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
Scan Date: ${scan ? new Date(scan.startTime).toLocaleString('en-US') : "No scan"}
Scan Duration: 60 seconds
Scan Session: ${scan?.sessionId ?? "None"}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚩 PRELIMINARY SCREENING FLAG
─────────────────────────────
Flag: ${currentFlag === "inconclusive" ? "No scan yet" : `${currentFlag.toUpperCase()} (${flagInfo[currentFlag].label})`}
Reason: ${flagExplanation}
Signal Quality: ${scan?.signalQuality ?? "unavailable"}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧬 SALIVA HORMONE TESTS (separate from the scan flag)
─────────────────────────────────────────────────────
${HORMONES.map((h) => {
  const latest = readingsOf(saliva.measurements, h.id).pop();
  return `${h.name}: ${latest
    ? `${latest.value} ${latest.unit}, collected ${new Date(latest.collectedAt).toLocaleString('en-US')} (${latest.source === "manual" ? "entered manually" : "from reader"})`
    : "Not yet tested"}`;
}).join("\n")}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💓 VITAL SIGNS
──────────────
Average Heart Rate: ${results.vitals.avgHR} bpm
Heart Rate Variability (RMSSD, estimated from heart rate): ${results.vitals.hrv} ms
SpO2: ${results.vitals.spo2}%
Skin Temperature: ${results.vitals.temp}°C
Average GSR: ${results.vitals.gsr} (raw sensor reading)
Movement Index: ${results.vitals.imu} °/s

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ HEALTH INDICATORS
────────────────────
PMS Markers: ${pmsText}

PCOS Markers: ${pcosText}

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

DISCLAIMER: The flag is a preliminary prototype screening indicator, 
not a medical diagnosis. This report is for informational purposes only and 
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
      text: `My CycleScan preliminary screening result: ${currentFlag === "inconclusive" ? "no scan yet" : `${currentFlag} flag`}. This is not a medical diagnosis.`,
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
                    {currentFlag !== "inconclusive" ? `${currentFlag.toUpperCase()} FLAG`
                      : loading ? "LOADING..." : "NO SCAN YET"}
                  </h2>
                  <p className={cn("text-sm font-medium", flagInfo[currentFlag].textColor)}>
                    {flagInfo[currentFlag].label}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground mb-1">Biosensor Analysis</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="px-2 py-1 bg-white/60 rounded">HRV (est.): {results.vitals.hrv}ms</div>
                  <div className="px-2 py-1 bg-white/60 rounded">GSR: {results.vitals.gsr} raw</div>
                  <div className="px-2 py-1 bg-white/60 rounded">SpO2: {results.vitals.spo2}%</div>
                  <div className="px-2 py-1 bg-white/60 rounded">IMU: {results.vitals.imu}°/s</div>
                </div>
              </div>
            </div>
            
            {/* Science Explanation */}
            <div className="mt-4 p-3 bg-white/50 rounded-xl text-xs text-muted-foreground">
              <p>{flagExplanation}</p>
              {scan && <p className="mt-1">Signal quality: {scan.signalQuality}.</p>}
              <p className="mt-1 font-medium">Preliminary prototype screening indicator, not a medical diagnosis.</p>
            </div>
          </CardContent>
        </Card>

        {/* Health Flags */}
        <Card className="border-0 shadow-card mb-6 animate-fade-in-up delay-200">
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
                  {pmsText}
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
                  {pcosText}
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
                <div className="text-xs text-muted-foreground">HRV (est.)</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-xl">
                <div className="text-lg font-bold">{results.vitals.temp}{scan?.temperatureAverage != null && "°"}</div>
                <div className="text-xs text-muted-foreground">Temp</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <SalivaHormoneSection saliva={saliva} />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-400">
          <Button
            variant="gradient"
            size="lg"
            className="flex-1 group"
            onClick={() => {
              // Next Actions reads the flag from this scan session
              navigate("/next-actions", scan ? { state: { sessionId: scan.sessionId, result: scan } } : undefined);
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
