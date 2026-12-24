import { EDA_CONFIG, HR_FILTER_CONFIG, QUALITY_CONFIG } from "@/config/scanConfig";
import { calculateEda } from "./edaCalculator";
import { calculateHrv, estimateRmssd } from "./hrvCalculator";
import { removeFalsePulses } from "./hrFilter";
import { calculateImu } from "./imuCalculator";
import type { SensorReading, SensorSample } from "./sensorTypes";
import { maxOf, mean, minOf, successiveChanges } from "./stats";

export type SignalQuality = "good" | "fair" | "limited" | "poor";
/** Why a scan has no flag: patch shaken hard, or no heart rate at all. */
export type RescanReason = "shaken" | "no-pulse" | null;

export interface ScanFeatures {
  sampleCount: number;
  heartRateAverage: number | null;
  heartRateMinimum: number | null;
  heartRateMaximum: number | null;
  /** Mean absolute change between successive BPM readings. A trend proxy, NOT HRV.
   *  null when too many readings were false to judge it. */
  hrTrendProxy: number | null;
  spo2Average: number | null;
  temperatureAverage: number | null;
  meanGSR: number | null;
  minGSR: number | null;
  maxGSR: number | null;
  sdGSR: number | null;
  meanGSRChange: number | null;
  edaTrend: string;
  /** null while the GSR direction is unverified. */
  edaEvents: number | null;
  edaEventsPerMinute: number | null;
  meanAngularSpeed: number | null;
  maxAngularSpeed: number | null;
  movementIndex: number | null;
  movementEvents: number;
  stationaryMs: number;
  activeMs: number;
  rmssd: number | null;
  sdnn: number | null;
  /** Estimated from BPM; display only. */
  rmssdEstimate: number | null;
  hrvAvailability: string;
  signalQuality: SignalQuality;
  validHrSamples: number;
  rescanReason: RescanReason;
}

export const analyseScan = (samples: SensorSample[], durationMs: number, edaConfig = EDA_CONFIG): ScanFeatures => {
  const imu = calculateImu(samples);
  const movingAt = new Set(imu.points.filter((p) => p.moving).map((p) => p.timestamp));
  // Motion corrupts optical and skin-contact sensors, so those readings are kept
  // in sensorHistory but left out of the physiological averages.
  // If the pulse was only caught while moving, those readings are all there is.
  const calm = samples.filter((s) => !movingAt.has(s.timestamp));
  const still = calm.some((s) => s.hr !== null) ? calm : samples;

  const valuesOf = (key: keyof SensorReading) =>
    still.map((s) => s[key]).filter((v): v is number => v !== null);
  const pulseCount = valuesOf("hr").length;
  const hr = removeFalsePulses(still).flatMap((s) => (s.hr === null ? [] : [s.hr]));
  // With many false readings, the remaining jumps say more about the sensor than the heart.
  const isPulseSteady = hr.length >= pulseCount * HR_FILTER_CONFIG.minKeptFraction;
  const eda = calculateEda(still, edaConfig);
  const edaEvents = eda.meanGSR === null || edaConfig.higherMeansMoreArousal === null ? null : eda.events.length;
  const hrv = calculateHrv([]);
  const rmssdEstimate = estimateRmssd(hr);
  const gsrCount = valuesOf("gsr").length;

  const coverageOf = (key: keyof SensorReading) => {
    const valid = still.filter((s) => s[key] !== null);
    return valid.length ? valid[valid.length - 1].timestamp - valid[0].timestamp : 0;
  };
  const coverageMs = Math.min(coverageOf("hr"), coverageOf("gsr"));
  const stillFraction = samples.length ? calm.length / samples.length : 0;

  const rescanReason: RescanReason = imu.shaken ? "shaken" : hr.length ? null : "no-pulse";
  const isLimited = hr.length < QUALITY_CONFIG.minValidHrSamples
    || gsrCount < QUALITY_CONFIG.minValidGsrSamples
    || coverageMs < QUALITY_CONFIG.minCoverageMs;

  return {
    sampleCount: samples.length,
    heartRateAverage: mean(hr),
    heartRateMinimum: minOf(hr),
    heartRateMaximum: maxOf(hr),
    hrTrendProxy: isPulseSteady ? mean(successiveChanges(hr).map(Math.abs)) : null,
    spo2Average: mean(valuesOf("spo2")),
    temperatureAverage: mean(valuesOf("temp")),
    meanGSR: eda.meanGSR,
    minGSR: eda.minGSR,
    maxGSR: eda.maxGSR,
    sdGSR: eda.sdGSR,
    meanGSRChange: eda.meanChange,
    edaTrend: eda.trend,
    edaEvents,
    edaEventsPerMinute: edaEvents === null ? null : edaEvents / (durationMs / 60_000),
    meanAngularSpeed: imu.meanMagnitude,
    maxAngularSpeed: imu.maxMagnitude,
    movementIndex: imu.movementIndex,
    movementEvents: imu.movementEvents,
    stationaryMs: imu.stationaryMs,
    activeMs: imu.activeMs,
    rmssd: hrv.rmssd,
    sdnn: hrv.sdnn,
    rmssdEstimate,
    hrvAvailability: hrv.rmssd === null && rmssdEstimate !== null ? "estimated-from-bpm" : hrv.availability,
    signalQuality: rescanReason ? "poor"
      : isLimited ? "limited"
      : stillFraction >= QUALITY_CONFIG.goodStillFraction ? "good" : "fair",
    validHrSamples: hr.length,
    rescanReason,
  };
};
