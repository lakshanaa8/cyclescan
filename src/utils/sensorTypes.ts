import { VALID_RANGES } from "@/config/scanConfig";

/** One snapshot of the hardware. null = missing, invalid or sensor not in contact. */
export interface SensorReading {
  hr: number | null;
  spo2: number | null;
  gsr: number | null;
  gx: number | null;
  gy: number | null;
  gz: number | null;
  temp: number | null;
}

export interface SensorSample extends SensorReading {
  /** Epoch ms when the app received the reading (the hardware sends no clock). */
  timestamp: number;
  /** Values the hardware sent that were unusable (0 or out of range), kept for fault finding. */
  rejected?: Partial<Record<keyof SensorReading, number | string>>;
}

const parse = (raw: unknown, range: { min: number; max: number }): number | null => {
  if (raw === null || raw === undefined || raw === "" || typeof raw === "boolean") return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= range.min && value <= range.max ? value : null;
};

/**
 * The current firmware publishes pox.getSpO2() * 2, so a true 95% arrives as 190.
 * The sensor library only reports 93-100%, so anything above 100 is a doubled
 * value, and firmware without the doubling keeps working unchanged.
 */
const parseSpo2 = (raw: unknown): number | null => {
  const doubled = parse(raw, { min: 101, max: 200 });
  return parse(doubled === null ? raw : doubled / 2, VALID_RANGES.spo2);
};

export const parseReading = (raw: unknown): SensorReading | null => {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  return {
    hr: parse(data.hr, VALID_RANGES.hr),
    spo2: parseSpo2(data.spo2),
    gsr: parse(data.gsr, VALID_RANGES.gsr),
    gx: parse(data.gx, VALID_RANGES.gyro),
    gy: parse(data.gy, VALID_RANGES.gyro),
    gz: parse(data.gz, VALID_RANGES.gyro),
    temp: parse(data.temp, VALID_RANGES.temp),
  };
};

/** What the hardware actually sent for every field that parseReading turned down. */
export const rejectedValues = (raw: unknown, reading: SensorReading): Pick<SensorSample, "rejected"> => {
  const data = raw as Record<string, unknown>;
  const rejected = Object.fromEntries(
    (Object.keys(reading) as (keyof SensorReading)[])
      .filter((key) => reading[key] === null && ["number", "string"].includes(typeof data[key]))
      .map((key) => [key, data[key] as number | string]),
  );
  // Firebase refuses undefined, so the key is left out when there is nothing to report.
  return Object.keys(rejected).length ? { rejected } : {};
};
