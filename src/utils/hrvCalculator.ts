import { HRV_ESTIMATE_CONFIG } from "@/config/scanConfig";
import { standardDeviation, successiveChanges } from "./stats";


export interface HrvSummary {
  rmssd: number | null;
  sdnn: number | null;
  availability: string;
}

/**
 * RMSSD and SDNN in ms, from true inter-beat intervals only.
 *
 * The current hardware publishes averaged BPM, which cannot be turned back into
 * beat-to-beat intervals, so the scan passes an empty list and gets nulls. When
 * the firmware publishes intervals, pass them here in milliseconds.
 */
export const calculateHrv = (ibiMs: number[]): HrvSummary => {
  if (ibiMs.length < 3) return { rmssd: null, sdnn: null, availability: "unavailable" };
  const differences = successiveChanges(ibiMs);
  return {
    rmssd: Math.sqrt(differences.reduce((sum, d) => sum + d * d, 0) / differences.length),
    sdnn: standardDeviation(ibiMs),
    availability: "available",
  };
};

export const bpmToIntervalMs = (bpm: number): number => 60_000 / bpm;

/**
 * Rough RMSSD in ms from successive BPM readings (interval = 60000 / BPM).
 *
 * The readings are seconds apart and already averaged by the sensor, so this is
 * not comparable with true beat-to-beat RMSSD. It is shown as an estimate,
 * stored separately from rmssd, and never used by the flag rules.
 */
export const estimateRmssd = (bpm: number[], config = HRV_ESTIMATE_CONFIG): number | null => {
  const intervals = bpm.map(bpmToIntervalMs);
  const differences = successiveChanges(intervals)
    .filter((d, i) => Math.abs(d) <= intervals[i] * config.maxIntervalChange);
  if (differences.length < config.minUsablePairs) return null;
  return Math.sqrt(differences.reduce((sum, d) => sum + d * d, 0) / differences.length);
};
