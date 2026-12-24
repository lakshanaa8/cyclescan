import { IMU_CONFIG, SCAN_CONFIG } from "@/config/scanConfig";
import type { SensorSample } from "./sensorTypes";
import { maxOf, mean, median } from "./stats";

/**
 * GX/GY/GZ come from the MPU6050 gyroscope (registers 0x43-0x48) and the firmware
 * already scales them to °/s (±500 range, raw / 65.5). Everything here is therefore ANGULAR
 * motion in °/s, never acceleration.
 *
 * A gyroscope at rest still reports a constant offset, so the per-axis median
 * of the scan is removed before judging whether the hand moved.
 */
export interface ImuPoint {
  timestamp: number;
  /** Offset-corrected angular speed in °/s, 0 when under the noise floor. */
  magnitude: number;
  moving: boolean;
}

export interface ImuSummary {
  points: ImuPoint[];
  meanMagnitude: number | null;
  maxMagnitude: number | null;
  /** Mean absolute change in angular speed between consecutive readings (°/s). */
  movementIndex: number | null;
  movementEvents: number;
  /** True when the patch was shaken so much that the scan must be repeated. */
  shaken: boolean;
  stationaryMs: number;
  activeMs: number;
}

export const calculateImu = (samples: SensorSample[], config = IMU_CONFIG): ImuSummary => {
  const valid = samples.filter((s) => s.gx !== null && s.gy !== null && s.gz !== null);
  if (valid.length < config.minSamplesForOffset) {
    return {
      points: [], meanMagnitude: null, maxMagnitude: null, movementIndex: null,
      movementEvents: 0, shaken: false, stationaryMs: 0, activeMs: 0,
    };
  }

  const offset = {
    x: median(valid.map((s) => s.gx!))!,
    y: median(valid.map((s) => s.gy!))!,
    z: median(valid.map((s) => s.gz!))!,
  };

  const points = valid.map((s) => {
    const raw = Math.hypot(s.gx! - offset.x, s.gy! - offset.y, s.gz! - offset.z);
    const magnitude = raw < config.noiseFloorDps ? 0 : raw;
    return { timestamp: s.timestamp, magnitude, moving: magnitude >= config.motionThresholdDps };
  });

  let movementEvents = points[0].moving ? 1 : 0;
  let stationaryMs = 0;
  let activeMs = 0;
  const differences: number[] = [];

  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];
    differences.push(Math.abs(current.magnitude - previous.magnitude));
    if (current.moving && !previous.moving) movementEvents++;

    const gap = current.timestamp - previous.timestamp;
    if (gap <= SCAN_CONFIG.maxSampleGapMs) {
      if (current.moving) activeMs += gap;
      else stationaryMs += gap;
    }
  }

  const magnitudes = points.map((p) => p.magnitude);
  const shakenCount = magnitudes.filter((m) => m >= config.shakeThresholdDps).length;
  return {
    points,
    shaken: shakenCount >= config.shakeMinReadings && shakenCount >= points.length * config.shakeMinFraction,
    meanMagnitude: mean(magnitudes),
    maxMagnitude: maxOf(magnitudes),
    movementIndex: mean(differences),
    movementEvents,
    stationaryMs,
    activeMs,
  };
};
