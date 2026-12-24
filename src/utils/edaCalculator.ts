import { EDA_CONFIG, SCAN_CONFIG } from "@/config/scanConfig";
import type { SensorSample } from "./sensorTypes";
import { maxOf, mean, median, minOf, standardDeviation, successiveChanges } from "./stats";

/** All GSR values are raw, uncalibrated sensor readings. They are NOT microsiemens. */
export interface EdaSummary {
  meanGSR: number | null;
  minGSR: number | null;
  maxGSR: number | null;
  sdGSR: number | null;
  /** Mean absolute change between consecutive readings. */
  meanChange: number | null;
  trend: "rising" | "falling" | "stable" | "unavailable";
  /** Timestamps of significant responses. Empty while the GSR direction is unverified. */
  events: number[];
}

const medianFilter = (values: number[], window: number): number[] => {
  const half = Math.floor(window / 2);
  return values.map((_, i) => median(values.slice(Math.max(0, i - half), i + half + 1))!);
};

/** Direction of the raw number itself, not of arousal. */
const trendOf = (values: number[], limit: number): EdaSummary["trend"] => {
  if (values.length < 4) return "unavailable";
  const half = Math.floor(values.length / 2);
  const change = mean(values.slice(half))! - mean(values.slice(0, half))!;
  return change > limit ? "rising" : change < -limit ? "falling" : "stable";
};

export const calculateEda = (samples: SensorSample[], config = EDA_CONFIG): EdaSummary => {
  const valid = samples.filter((s) => s.gsr !== null);
  const values = valid.map((s) => s.gsr!);
  const meanGSR = mean(values);

  if (meanGSR === null) {
    return {
      meanGSR: null, minGSR: null, maxGSR: null, sdGSR: null,
      meanChange: null, trend: "unavailable", events: [],
    };
  }

  const statistics = {
    meanGSR,
    minGSR: minOf(values),
    maxGSR: maxOf(values),
    sdGSR: standardDeviation(values),
    meanChange: mean(successiveChanges(values).map(Math.abs)),
    trend: trendOf(values, meanGSR * config.trendFraction),
  };
  // Without a verified direction a rise in arousal cannot be told from a fall.
  if (config.higherMeansMoreArousal === null) return { ...statistics, events: [] };

  const direction = config.higherMeansMoreArousal ? 1 : -1;
  const filtered = medianFilter(values, config.filterWindow).map((v) => v * direction);
  const minRise = meanGSR * config.minRiseFraction;

  // Walk the signal: a rise of minRise above the last trough is one response;
  // the next can only start once the signal has come back down from its peak.
  const events: number[] = [];
  let trough = filtered[0];
  let peak = filtered[0];
  let inResponse = false;
  for (let i = 1; i < filtered.length; i++) {
    const value = filtered[i];
    const { timestamp } = valid[i];

    if (timestamp - valid[i - 1].timestamp > SCAN_CONFIG.maxSampleGapMs) {
      trough = peak = value;
      inResponse = false;
    } else if (inResponse) {
      peak = Math.max(peak, value);
      if (value <= peak - minRise / 2) {
        inResponse = false;
        trough = value;
      }
    } else {
      trough = Math.min(trough, value);
      if (value - trough >= minRise) {
        const last = events[events.length - 1];
        if (last === undefined || timestamp - last >= config.minEventSpacingMs) events.push(timestamp);
        inResponse = true;
        peak = value;
      }
    }
  }

  return { ...statistics, events };
};
