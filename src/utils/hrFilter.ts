import { HR_FILTER_CONFIG } from "@/config/scanConfig";
import type { SensorSample } from "./sensorTypes";
import { median } from "./stats";

/**
 * Blanks heart rates far from the median, which on this sensor are missed or
 * double-counted beats. Nothing is replaced or invented, and sensorHistory
 * keeps every original reading.
 */
export const removeFalsePulses = (samples: SensorSample[], config = HR_FILTER_CONFIG): SensorSample[] => {
  const centre = median(samples.flatMap((s) => (s.hr === null ? [] : [s.hr])));
  if (centre === null) return samples;
  const isPlausible = (hr: number) => Math.abs(hr - centre) <= centre * config.maxDeviation;
  if (!samples.some((s) => s.hr !== null && isPlausible(s.hr))) return samples;
  return samples.map((s) => (s.hr === null || isPlausible(s.hr) ? s : { ...s, hr: null }));
};
