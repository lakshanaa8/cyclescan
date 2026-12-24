/**
 * Every tunable number used by the scan lives here.
 *
 * These are PROTOTYPE screening thresholds, not validated medical cut-offs.
 * If you change any of them, bump CLASSIFICATION_VERSION so that stored
 * results can be traced back to the rules that produced them.
 */
export const CLASSIFICATION_VERSION = "prototype-1.4.0";

export const SCAN_CONFIG = {
  durationMs: 60_000,
  /** No update for this long = device is not sending. The device publishes about every 5 s. */
  staleAfterMs: 12_000,
  /** Keep the last valid HR / SpO2 on the cards this long when newer readings lack one. */
  displayHoldMs: 20_000,
  /** Longer gaps than this are not bridged in charts or counted in durations. */
  maxSampleGapMs: 15_000,
  /** How long to wait for Firebase before carrying on without it. */
  firebaseTimeoutMs: 6_000,
};

/** Readings outside these limits are treated as unavailable (sensor off / bad contact). */
export const VALID_RANGES = {
  hr: { min: 40, max: 180 },
  spo2: { min: 70, max: 100 },
  /** The circuit reads 0 with nothing attached; under 100 the electrodes are barely touching. */
  gsr: { min: 100, max: 4_095 },
  temp: { min: 15, max: 45 },
  gyro: { min: -2_000, max: 2_000 },
};

/** Gyroscope thresholds in °/s. */
export const IMU_CONFIG = {
  /** Resting-offset-corrected rotation below this is sensor noise. */
  noiseFloorDps: 2,
  /** At or above this the hand is considered to be moving. */
  motionThresholdDps: 15,
  /** At or above this the patch is being shaken hard, not just moved. */
  shakeThresholdDps: 100,
  /** A scan must be repeated when at least this share of its readings was shaken... */
  shakeMinFraction: 0.4,
  /** ...and at least this many readings. */
  shakeMinReadings: 2,
  /** Readings needed before the resting offset can be estimated. */
  minSamplesForOffset: 3,
  /** Keep the on-screen warning up this long after the last movement. */
  warningHoldMs: 5_000,
};

export const EDA_CONFIG = {
  /** Median filter width in samples (odd number). */
  filterWindow: 3,
  /** An event is a rise from trough to peak of at least this share of the mean GSR. */
  minRiseFraction: 0.05,
  minEventSpacingMs: 1_000,
  /** First-half vs second-half change needed to call the trend rising/falling. */
  trendFraction: 0.05,
  /**
   * Which way the published gsr number moves when the skin gets sweatier.
   *   true  = it goes UP   (conductance, or a circuit that rises with sweat)
   *   false = it goes DOWN (resistance, or a circuit that falls with sweat)
   *   null  = not verified: GSR is recorded and charted but never affects the flag
   *
   * A raw ADC value can go either way depending on the circuit. To verify: wear
   * the electrodes, note the reading, then moisten the fingertips and compare.
   *
   * Measured on this device (GSR Sensor V2.0, 24 Dec 2026): open 0, dry fingers
   * 463, wet fingers 728, so the number rises with moisture.
   */
  higherMeansMoreArousal: true as boolean | null,
};

/** Removing false pulse readings (missed or double-counted beats). */
export const HR_FILTER_CONFIG = {
  /** A reading further than this share from the scan's median is discarded. */
  maxDeviation: 0.3,
  /** Heart rate stability is judged only when at least this share was kept. */
  minKeptFraction: 0.7,
};

/** Estimating RMSSD from published BPM values. */
export const HRV_ESTIMATE_CONFIG = {
  /** Neighbouring intervals differing by more than this are treated as sensor artefacts. */
  maxIntervalChange: 0.2,
  minUsablePairs: 1,
};

/**
 * Any scan with a pulse reading gets a flag. A scan that misses one of these
 * limits is marked "limited": it can be GREEN or YELLOW, but never RED, and it
 * is left out of the personal baseline.
 */
export const QUALITY_CONFIG = {
  minValidHrSamples: 3,
  minValidGsrSamples: 5,
  /** Usable readings must span at least this much of the scan. */
  minCoverageMs: 40_000,
  /** At or above this share, with full coverage, quality is "good". */
  goodStillFraction: 0.85,
};

export const FLAG_CONFIG = {
  /** Average HR above this counts as one moderate indicator. */
  hrHighBpm: 100,
  /** ...or this many bpm above the person's own baseline. */
  hrAboveBaselineBpm: 15,
  /** Mean change between successive HR readings (trend proxy, NOT HRV). */
  hrUnstableBpm: 6,
  /** RMSSD or SDNN this share below baseline. Applies only to true beat-to-beat HRV. */
  hrvBelowBaselineFraction: 0.2,
  /** Average SpO2 below this adds a note. It never counts towards the flag. */
  spo2NoteBelow: 95,
  /** Mean GSR this share towards higher arousal than the person's own baseline.
   *  Wide because resting scans on this device ranged from about 300 to 610. */
  gsrAboveBaselineFraction: 0.5,
  /** EDA events per minute. */
  edaEventsPerMinute: 10,
  /** Moderate indicators needed for YELLOW. At least one must come from heart data, not GSR. */
  yellowMinIndicators: 2,
  /** The first N usable scans form the person's baseline. */
  baselineScans: 3,
  /** RED needs heart and GSR indicators together in this many scans in a row... */
  redConsecutiveScans: 3,
  /** ...recorded on at least this many different days. */
  redMinDistinctDays: 3,
};
