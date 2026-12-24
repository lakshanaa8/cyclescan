import { equalTo, get, onValue, orderByChild, push, type DataSnapshot, type Query, query, ref, set } from "firebase/database";
import { SCAN_CONFIG } from "@/config/scanConfig";
import { db } from "./firebase";
import type { Indicator, ScanFlag } from "./flagClassifier";
import type { RescanReason, SignalQuality } from "./scanAnalysis";
import type { SensorSample } from "./sensorTypes";

/** Shape of scanResults/{sessionId}. Firebase drops null fields; they are read back as null. */
export interface ScanResult {
  sessionId: string;
  subjectId: string;
  startTime: number;
  endTime: number;
  duration: number;
  heartRateAverage: number | null;
  heartRateMinimum: number | null;
  heartRateMaximum: number | null;
  hrTrendProxy: number | null;
  spo2Average: number | null;
  temperatureAverage: number | null;
  meanGSR: number | null;
  minGSR: number | null;
  maxGSR: number | null;
  sdGSR: number | null;
  meanGSRChange: number | null;
  edaTrend: string;
  edaEvents: number | null;
  meanAngularSpeed: number | null;
  maxAngularSpeed: number | null;
  movementIndex: number | null;
  movementEvents: number;
  stationaryMs: number;
  activeMs: number;
  sampleCount: number;
  rmssd: number | null;
  sdnn: number | null;
  rmssdEstimate: number | null;
  hrvAvailability: string;
  signalQuality: SignalQuality;
  validHrSamples: number;
  rescanReason: RescanReason;
  flag: ScanFlag;
  flagExplanation: string;
  indicators: Indicator[];
  classificationVersion: string;
}

const NULLABLE: (keyof ScanResult)[] = [
  "heartRateAverage", "heartRateMinimum", "heartRateMaximum", "hrTrendProxy", "spo2Average",
  "temperatureAverage", "meanGSR", "minGSR", "maxGSR", "sdGSR", "meanGSRChange", "edaEvents",
  "meanAngularSpeed", "maxAngularSpeed", "movementIndex", "rmssd", "sdnn", "rmssdEstimate", "rescanReason",
];

const fromFirebase = (value: Partial<ScanResult>): ScanResult => ({
  ...(Object.fromEntries(NULLABLE.map((key) => [key, null])) as unknown as ScanResult),
  ...value,
  indicators: value.indicators ?? [],
});

export const withTimeout = <T,>(work: Promise<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Firebase did not respond")), SCAN_CONFIG.firebaseTimeoutMs);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });

const requireDb = () => {
  if (!db) throw new Error("Firebase is not configured");
  return db;
};

/**
 * Random ID that links one person's scans together without putting their name
 * in the database. The name-to-ID link stays in this browser.
 */
export const getSubjectId = (): string => {
  const key = `cyclescan:subject:${localStorage.getItem("username") || "guest"}`;
  let id = localStorage.getItem(key);
  if (!id) {
    id = push(ref(requireDb(), "scanResults")).key!;
    localStorage.setItem(key, id);
  }
  return id;
};

export const createSessionId = (): string => push(ref(requireDb(), "scanResults")).key!;

export const saveSample = (sessionId: string, sample: SensorSample): Promise<void> =>
  set(push(ref(requireDb(), `sensorHistory/${sessionId}`)), sample);

export const saveScanResult = (result: ScanResult): Promise<void> =>
  withTimeout(set(ref(requireDb(), `scanResults/${result.sessionId}`), result));

export const loadScan = async (sessionId: string): Promise<ScanResult | null> => {
  const snapshot = await withTimeout(get(ref(requireDb(), `scanResults/${sessionId}`)));
  return snapshot.exists() ? fromFirebase(snapshot.val()) : null;
};

// get() rejects a filtered query when the database rules have no index for it.
// A one-time listener also works without the index (Firebase then filters in the
// browser), so history loads whether or not ".indexOn": "subjectId" is set.
const readOnce = (target: Query) =>
  new Promise<DataSnapshot>((resolve, reject) => onValue(target, resolve, reject, { onlyOnce: true }));

/** This person's scans that produced a flag, oldest first. */
export const loadScanHistory = async (): Promise<ScanResult[]> => {
  const scans = query(ref(requireDb(), "scanResults"), orderByChild("subjectId"), equalTo(getSubjectId()));
  const snapshot = await withTimeout(readOnce(scans));
  return Object.values((snapshot.val() ?? {}) as Record<string, Partial<ScanResult>>)
    .map(fromFirebase)
    .filter((scan) => scan.flag !== "inconclusive")
    .sort((a, b) => a.startTime - b.startTime);
};
