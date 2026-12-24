import { useNavigate } from "react-router-dom";
import { Clock } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { cn } from "@/lib/utils";
import type { ScanFlag } from "@/utils/flagClassifier";
import type { ScanResult } from "@/utils/scanStore";

const DOT: Record<ScanFlag, string> = {
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  red: "bg-red-500",
  inconclusive: "bg-muted-foreground",
};

/** Earlier scans, newest first. Each row opens that scan's results. */
const ScanHistory = ({ scans }: { scans: ScanResult[] }) => {
  const navigate = useNavigate();
  if (!scans.length) return null;

  return (
    <GlassCard className="p-6">
      <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary" />
        Previous Scans
      </h2>
      <div className="space-y-2 max-h-72 overflow-y-auto">
        {[...scans].reverse().map((scan) => (
          <button
            key={scan.sessionId}
            onClick={() => navigate("/results", { state: { sessionId: scan.sessionId, result: scan } })}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/60 hover:bg-white text-left text-sm transition-all"
          >
            <span className={cn("w-3 h-3 rounded-full flex-shrink-0", DOT[scan.flag])} />
            <span className="font-medium capitalize">{scan.flag}</span>
            <span className="text-muted-foreground">{new Date(scan.startTime).toLocaleString()}</span>
            <span className="ml-auto text-xs text-muted-foreground">
              HR {scan.heartRateAverage?.toFixed(0) ?? "—"} · GSR {scan.meanGSR?.toFixed(0) ?? "—"}
            </span>
          </button>
        ))}
      </div>
    </GlassCard>
  );
};

export default ScanHistory;
