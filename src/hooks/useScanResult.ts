import { useEffect, useState } from "react";
import { loadScan, loadScanHistory, type ScanResult } from "@/utils/scanStore";

/**
 * Loads one scan from Firebase, or the person's latest one when no session ID
 * is given. `fallback` is the result handed over by the previous page and is
 * used only if Firebase does not have it (for example, the save failed).
 */
export const useScanResult = (sessionId?: string, fallback?: ScanResult) => {
  const [state, setState] = useState<{
    scan: ScanResult | null; history: ScanResult[]; loading: boolean; failed: boolean;
  }>({ scan: fallback ?? null, history: [], loading: true, failed: false });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, scan: fallback ?? null, loading: true, failed: false }));

    const load = async () => {
      const [history, requested] = await Promise.allSettled([
        loadScanHistory(),
        sessionId ? loadScan(sessionId) : Promise.resolve(null),
      ]);
      if (cancelled) return;
      const scans = history.status === "fulfilled" ? history.value : [];
      const stored = sessionId
        ? (requested.status === "fulfilled" && requested.value?.flag !== "inconclusive" ? requested.value : null)
        : scans[scans.length - 1] ?? null;
      setState({
        scan: stored ?? fallback ?? null,
        history: scans,
        loading: false,
        failed: history.status === "rejected" || requested.status === "rejected",
      });
    };
    void load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fallback belongs to sessionId
  }, [sessionId]);

  return state;
};
