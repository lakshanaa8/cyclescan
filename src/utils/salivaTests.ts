import { addDays, format, isValid, parseISO, startOfDay } from "date-fns";
import { onValue, push, ref, remove, set, update } from "firebase/database";
import { db } from "./firebase";
import { getSubjectId, withTimeout } from "./scanStore";

/**
 * Periodic saliva hormone tests. Kept apart from the wearable scan on purpose:
 * nothing here is read by the flag rules.
 *
 * salivaTests/{subjectId}/
 *   activeCycle                        "yyyy-MM-dd", first day of the period
 *   cycles/{cycleStart}/days/{testId}        planned cycle day
 *   cycles/{cycleStart}/collected/{testId}   epoch ms of the actual collection
 *   measurements/{id}                  append-only, never overwritten
 */
export const HORMONES = [
  { id: "testosterone", name: "Testosterone", short: "T", color: "hsl(265, 55%, 62%)" },
  { id: "progesterone", name: "Progesterone", short: "P", color: "hsl(345, 65%, 60%)" },
  { id: "estradiol", name: "Estradiol", short: "E2", color: "hsl(175, 50%, 42%)" },
  { id: "cortisol", name: "Cortisol", short: "C", color: "hsl(15, 75%, 60%)" },
] as const;
export type HormoneId = (typeof HORMONES)[number]["id"];

export const UNITS = ["pg/mL", "ng/mL", "ng/dL", "µg/dL", "pmol/L", "nmol/L"] as const;

/** Current project protocol, not a universal medical schedule. */
export const TESTS = [
  { id: "t1", label: "Test 1", day: 3, phase: "Early Follicular", purpose: "Establish baseline hormone levels" },
  { id: "t2", label: "Test 2", day: 8, phase: "Follicular Growth", purpose: "Observe estrogen rise" },
  { id: "t3", label: "Test 3", day: 14, phase: "Ovulation Window", purpose: "Observe hormone patterns around ovulation" },
  { id: "t4", label: "Test 4", day: 21, phase: "Mid-Luteal", purpose: "Monitor progesterone levels" },
  { id: "t5", label: "Test 5", day: 26, phase: "Late Luteal", purpose: "Observe late-cycle hormone changes" },
] as const;
export type TestId = (typeof TESTS)[number]["id"];

/** A change smaller than this share of the previous value is shown as stable. */
const STABLE_FRACTION = 0.1;

export interface HormoneValue {
  value: number;
  unit: string;
}
export type HormoneValues = Partial<Record<HormoneId, HormoneValue>>;
/** "reader" is reserved for the future Bluetooth integration. */
export type MeasurementSource = "manual" | "reader";

export interface Measurement {
  id: string;
  cycleStart: string;
  testId: TestId;
  collectedAt: number;
  recordedAt: number;
  source: MeasurementSource;
  values: HormoneValues;
}

export interface SalivaCycle {
  days: Record<TestId, number>;
  collected: Partial<Record<TestId, number>>;
}

export interface SalivaData {
  activeCycle: string | null;
  cycles: Record<string, SalivaCycle>;
  /** Oldest collection first; corrections follow the entry they replace. */
  measurements: Measurement[];
}

export type TestStatus = "Upcoming" | "Completed" | "Missed";
export type Trend = "Increasing" | "Decreasing" | "Stable" | "Insufficient Data";

export const defaultDays = () =>
  Object.fromEntries(TESTS.map((t) => [t.id, t.day])) as Record<TestId, number>;

export const toCycle = (raw?: Partial<SalivaCycle>): SalivaCycle => ({
  days: { ...defaultDays(), ...raw?.days },
  collected: raw?.collected ?? {},
});

export const plannedDate = (cycleStart: string, day: number) => addDays(parseISO(cycleStart), day - 1);

export const testStatus = (cycleStart: string | null, cycle: SalivaCycle, testId: TestId, now = new Date()): TestStatus => {
  if (cycle.collected[testId] !== undefined) return "Completed";
  if (!cycleStart) return "Upcoming";
  return plannedDate(cycleStart, cycle.days[testId]) < startOfDay(now) ? "Missed" : "Upcoming";
};

/** Text field to number. Blank means "not measured"; 0 is a real value. */
export const parseHormoneInput = (text: string): number | null | "invalid" => {
  if (!text.trim()) return null;
  const value = Number(text);
  return Number.isFinite(value) && value >= 0 ? value : "invalid";
};

export interface HormoneReading extends HormoneValue {
  collectedAt: number;
  source: MeasurementSource;
}

/** One reading per collected sample, oldest first. The newest entry for a sample wins. */
export const readingsOf = (measurements: Measurement[], hormone: HormoneId): HormoneReading[] => {
  const bySample = new Map<string, HormoneReading>();
  for (const m of [...measurements].sort((a, b) => a.recordedAt - b.recordedAt)) {
    const value = m.values[hormone];
    if (value) bySample.set(`${m.cycleStart}/${m.testId}`, { ...value, collectedAt: m.collectedAt, source: m.source });
  }
  return [...bySample.values()].sort((a, b) => a.collectedAt - b.collectedAt);
};

export const trendOf = (readings: HormoneReading[]): Trend => {
  const [previous, latest] = readings.slice(-2);
  if (!latest || previous.unit !== latest.unit) return "Insufficient Data";
  const change = latest.value - previous.value;
  if (Math.abs(change) <= previous.value * STABLE_FRACTION) return "Stable";
  return change > 0 ? "Increasing" : "Decreasing";
};

/** First day of the last period from Profile Setup, used only as a starting suggestion. */
export const cycleStartFromProfile = (): string | null => {
  try {
    const date = new Date(JSON.parse(localStorage.getItem("userProfile") || "null")?.lastPeriodDate ?? NaN);
    return isValid(date) ? format(date, "yyyy-MM-dd") : null;
  } catch {
    return null;
  }
};

const root = () => {
  if (!db) throw new Error("Firebase is not configured");
  return `salivaTests/${getSubjectId()}`;
};

export const subscribeSaliva = (onData: (data: SalivaData) => void, onError: (error: Error) => void) =>
  onValue(ref(db!, root()), (snapshot) => {
    const raw = snapshot.val() ?? {};
    onData({
      activeCycle: raw.activeCycle ?? null,
      cycles: Object.fromEntries(
        Object.entries((raw.cycles ?? {}) as Record<string, Partial<SalivaCycle>>).map(([k, v]) => [k, toCycle(v)]),
      ),
      measurements: Object.entries((raw.measurements ?? {}) as Record<string, Omit<Measurement, "id">>)
        .map(([id, m]) => ({ ...m, id, values: m.values ?? {} }))
        .sort((a, b) => a.collectedAt - b.collectedAt || a.recordedAt - b.recordedAt),
    });
  }, onError);

export const saveCyclePlan = (cycleStart: string, days: Record<TestId, number>) =>
  withTimeout(update(ref(db!, root()), { activeCycle: cycleStart, [`cycles/${cycleStart}/days`]: days }));

export const saveCollection = (cycleStart: string, cycle: SalivaCycle, testId: TestId, collectedAt: number) =>
  withTimeout(update(ref(db!, root()), {
    activeCycle: cycleStart,
    [`cycles/${cycleStart}/days`]: cycle.days,
    [`cycles/${cycleStart}/collected/${testId}`]: collectedAt,
  }));

export const undoCollection = (cycleStart: string, testId: TestId) =>
  withTimeout(remove(ref(db!, `${root()}/cycles/${cycleStart}/collected/${testId}`)));

/** Always adds a new record. The future reader integration calls this with source "reader". */
export const addMeasurement = (measurement: Omit<Measurement, "id" | "recordedAt">) =>
  withTimeout(set(push(ref(db!, `${root()}/measurements`)), { ...measurement, recordedAt: Date.now() }));
