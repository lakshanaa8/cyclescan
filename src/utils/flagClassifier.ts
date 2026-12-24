import { CLASSIFICATION_VERSION, FLAG_CONFIG } from "@/config/scanConfig";
import type { ScanFeatures, SignalQuality } from "./scanAnalysis";
import { mean, round } from "./stats";

export type FlagType = "green" | "yellow" | "red";
export type ScanFlag = FlagType | "inconclusive";

export type Indicator = "hrElevated" | "hrUnstable" | "hrvLow" | "gsrElevated" | "edaActive";

const INDICATOR_TEXT: Record<Indicator, string> = {
  hrElevated: "raised average heart rate",
  hrUnstable: "unstable heart rate trend",
  hrvLow: "HRV below your personal baseline",
  gsrElevated: "GSR arousal above your personal baseline",
  edaActive: "frequent EDA responses",
};

/** The parts of an earlier result the rules need. Oldest first. */
export interface PastScan {
  startTime: number;
  flag: ScanFlag;
  heartRateAverage: number | null;
  meanGSR: number | null;
  rmssd: number | null;
  sdnn: number | null;
  indicators: Indicator[];
  signalQuality: SignalQuality;
  classificationVersion: string;
}

export interface Classification {
  flag: ScanFlag;
  flagExplanation: string;
  indicators: Indicator[];
  classificationVersion: string;
}

const isHeartIndicator = (i: Indicator) => i === "hrElevated" || i === "hrUnstable" || i === "hrvLow";
const isAdverse = (indicators: Indicator[]) =>
  indicators.some(isHeartIndicator) && indicators.includes("gsrElevated");

/**
 * Preliminary prototype screening only, never a diagnosis.
 *
 * GSR is an arousal indicator, not a PCOS marker, so GSR findings alone can
 * never raise the flag above GREEN: YELLOW and RED also need a heart finding.
 * Missing HRV never counts against the person. SpO2 only adds a note, and
 * readings taken during movement were already removed by analyseScan.
 */
export const classifyScan = (
  features: ScanFeatures,
  startTime: number,
  history: PastScan[],
  gsrRisesWithArousal: boolean | null,
  config = FLAG_CONFIG,
): Classification => {
  const done = (flag: ScanFlag, flagExplanation: string, indicators: Indicator[] = []): Classification => ({
    flag, flagExplanation, indicators, classificationVersion: CLASSIFICATION_VERSION,
  });

  if (features.rescanReason) {
    return done("inconclusive", features.rescanReason === "shaken"
      ? "The patch was shaken too much during the scan."
      : "No heart rate was detected during the scan.");
  }
  const isLimited = features.signalQuality === "limited";

  // Scans made under other rules were filtered differently, so they are not comparable.
  const usable = history.filter((s) =>
    s.flag !== "inconclusive" && s.signalQuality !== "limited" && s.classificationVersion === CLASSIFICATION_VERSION);
  const reference = usable.slice(0, config.baselineScans);
  const hasBaseline = reference.length >= config.baselineScans;
  const baselineOf = (key: "heartRateAverage" | "meanGSR" | "rmssd" | "sdnn") =>
    hasBaseline ? mean(reference.map((s) => s[key] ?? null).filter((v): v is number => v !== null)) : null;
  const baselineHr = baselineOf("heartRateAverage");
  const baselineGsr = baselineOf("meanGSR");

  const indicators: Indicator[] = [];
  const hr = features.heartRateAverage!;
  if (hr > config.hrHighBpm || (baselineHr !== null && hr > baselineHr + config.hrAboveBaselineBpm)) {
    indicators.push("hrElevated");
  }
  if (features.hrTrendProxy !== null && features.hrTrendProxy > config.hrUnstableBpm) {
    indicators.push("hrUnstable");
  }
  const isHrvLow = (["rmssd", "sdnn"] as const).some((key) => {
    const value = features[key];
    const baseline = baselineOf(key);
    return value !== null && baseline !== null && value < baseline * (1 - config.hrvBelowBaselineFraction);
  });
  if (isHrvLow) indicators.push("hrvLow");
  if (baselineGsr !== null && gsrRisesWithArousal !== null) {
    const change = (features.meanGSR! - baselineGsr) / baselineGsr;
    if ((gsrRisesWithArousal ? change : -change) > config.gsrAboveBaselineFraction) {
      indicators.push("gsrElevated");
    }
  }
  if (features.edaEventsPerMinute !== null && features.edaEventsPerMinute > config.edaEventsPerMinute) {
    indicators.push("edaActive");
  }

  const baselineText = hasBaseline
    ? ` Compared with your baseline (${round(baselineHr, 0)} bpm, raw GSR ${round(baselineGsr, 0)}).`
    : ` Personal baseline still building (${reference.length + (isLimited ? 0 : 1)} of ${config.baselineScans} scans).`;
  const gsrText = gsrRisesWithArousal === null
    ? " GSR was recorded but not used, because the sensor direction is not verified."
    : hasBaseline ? "" : " GSR level needs the baseline, so it was not judged.";
  const spo2Text = features.spo2Average !== null && features.spo2Average < config.spo2NoteBelow
    ? ` SpO2 averaged ${round(features.spo2Average, 0)}%: check the sensor contact, and speak to a doctor if it stays low.`
    : "";
  const limitedText = isLimited
    ? ` Based on only ${features.validHrSamples} heart rate reading${features.validHrSamples === 1 ? "" : "s"}, so repeat the scan for a firmer result.`
    : "";
  const baselineNote = limitedText + baselineText + gsrText + spo2Text;
  const found = indicators.map((i) => INDICATOR_TEXT[i]).join(" + ");

  if (isAdverse(indicators) && !isLimited) {
    const previous = usable.slice(-(config.redConsecutiveScans - 1));
    const days = new Set([startTime, ...previous.map((s) => s.startTime)].map((t) => new Date(t).toDateString()));
    if (
      previous.length === config.redConsecutiveScans - 1 &&
      previous.every((s) => isAdverse(s.indicators)) &&
      days.size >= config.redMinDistinctDays
    ) {
      return done(
        "red",
        `Persistent across ${config.redConsecutiveScans} scans on ${days.size} different days: ${found}.${baselineNote}`,
        indicators,
      );
    }
  }

  const hasHeartFinding = indicators.some(isHeartIndicator);
  if (hasHeartFinding && indicators.length >= config.yellowMinIndicators) {
    return done("yellow", `Multiple moderate indicators: ${found}.${baselineNote}`, indicators);
  }

  const summary = !found ? `${features.hrTrendProxy === null ? "Heart rate" : "Stable heart rate"} in range and no combination of adverse indicators`
    : hasHeartFinding ? `Only one moderate indicator (${found})`
    : `Signs of arousal only (${found}), which can come from stress, heat or activity`;
  return done("green", `${summary}.${baselineNote}`, indicators);
};
