import { useCallback, useEffect, useRef, useState } from "react";
import { EDA_CONFIG, SCAN_CONFIG } from "@/config/scanConfig";
import { classifyScan } from "@/utils/flagClassifier";
import { analyseScan } from "@/utils/scanAnalysis";
import { createSessionId, getSubjectId, loadScanHistory, saveSample, saveScanResult, type ScanResult } from "@/utils/scanStore";
import type { SensorSample } from "@/utils/sensorTypes";
import { round } from "@/utils/stats";
import { useFirebaseSensors } from "./useFirebaseSensors";

interface Session {
  id: string;
  startTime: number;
  samples: SensorSample[];
  failedWrites: number;
}

export interface FinishedScan {
  result: ScanResult;
  saved: boolean;
  /** False when earlier scans could not be read, so no baseline was used. */
  historyLoaded: boolean;
  failedWrites: number;
}

const buildResult = async (session: Session): Promise<Omit<FinishedScan, "saved">> => {
  const { edaEventsPerMinute, ...features } =
    analyseScan(session.samples, SCAN_CONFIG.durationMs);

  let history: ScanResult[] = [];
  let historyLoaded = true;
  try {
    history = await loadScanHistory();
  } catch (error) {
    console.error("Could not load earlier scans:", error);
    historyLoaded = false;
  }

  const classification = classifyScan(
    { ...features, edaEventsPerMinute },
    session.startTime, history, EDA_CONFIG.higherMeansMoreArousal,
  );

  const rounded = Object.fromEntries(
    Object.entries(features).map(([key, value]) => [key, typeof value === "number" ? round(value) : value]),
  ) as typeof features;

  return {
    historyLoaded,
    failedWrites: session.failedWrites,
    result: {
      ...rounded,
      ...classification,
      sessionId: session.id,
      subjectId: getSubjectId(),
      startTime: session.startTime,
      endTime: session.startTime + SCAN_CONFIG.durationMs,
      duration: SCAN_CONFIG.durationMs / 1000,
    },
  };
};

/** Runs one 60-second recording at a time and reports the finished result. */
export const useLiveScan = (onFinished: (scan: FinishedScan) => void) => {
  const [isScanning, setIsScanning] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [samples, setSamples] = useState<SensorSample[]>([]);
  const sessionRef = useRef<Session | null>(null);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  const { reading, status } = useFirebaseSensors((sample) => {
    const session = sessionRef.current;
    if (!session || sample.timestamp - session.startTime > SCAN_CONFIG.durationMs) return;
    session.samples.push(sample);
    setSamples([...session.samples]);
    saveSample(session.id, sample).catch((error) => {
      session.failedWrites++;
      console.error("Could not store a sensor reading:", error);
    });
  });

  const start = useCallback(() => {
    const session: Session = { id: createSessionId(), startTime: Date.now(), samples: [], failedWrites: 0 };
    sessionRef.current = session;
    setSamples([]);
    setElapsedMs(0);
    setStartTime(session.startTime);
    setIsScanning(true);
  }, []);

  useEffect(() => {
    if (!isScanning) return;
    let cancelled = false;

    const finish = async (session: Session) => {
      const built = await buildResult(session);
      let saved = true;
      try {
        await saveScanResult(built.result);
      } catch (error) {
        console.error("Could not save the scan result:", error);
        saved = false;
      }
      if (!cancelled) onFinishedRef.current({ ...built, saved });
    };

    const timer = setInterval(() => {
      const session = sessionRef.current;
      if (!session) return;
      const elapsed = Date.now() - session.startTime;
      setElapsedMs(Math.min(elapsed, SCAN_CONFIG.durationMs));
      if (elapsed >= SCAN_CONFIG.durationMs) {
        clearInterval(timer);
        sessionRef.current = null;
        void finish(session);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isScanning, startTime]);

  useEffect(() => () => { sessionRef.current = null; }, []);

  const reset = useCallback(() => setIsScanning(false), []);

  return {
    isScanning, start, reset, startTime, elapsedMs, samples, reading, status,
    isComplete: isScanning && elapsedMs >= SCAN_CONFIG.durationMs,
  };
};
