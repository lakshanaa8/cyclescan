import { useEffect, useRef, useState } from "react";
import { onValue, ref } from "firebase/database";
import { SCAN_CONFIG } from "@/config/scanConfig";
import { db } from "@/utils/firebase";
import { parseReading, rejectedValues, type SensorSample } from "@/utils/sensorTypes";

export type SensorStatus = "not-configured" | "error" | "connecting" | "waiting" | "live";

/**
 * Live view of the sensorData node.
 *
 * The first snapshot after subscribing is whatever was last left in the
 * database, possibly hours old, so it is never reported as a reading. The node
 * is overwritten in place, so updates that arrive faster than Firebase delivers
 * them are lost, and an update identical to the previous one is not delivered.
 */
export const useFirebaseSensors = (onSample?: (sample: SensorSample) => void) => {
  const [latest, setLatest] = useState<SensorSample | null>(null);
  const [connected, setConnected] = useState(false);
  const [failed, setFailed] = useState(false);
  const [isFresh, setIsFresh] = useState(false);
  const onSampleRef = useRef(onSample);
  onSampleRef.current = onSample;

  useEffect(() => {
    if (!db) return;
    let isFirst = true;
    const lastValid = { hr: { value: null as number | null, timestamp: 0 }, spo2: { value: null as number | null, timestamp: 0 } };
    let staleTimer: ReturnType<typeof setTimeout>;

    const stopConnection = onValue(ref(db, ".info/connected"), (s) => setConnected(s.val() === true));
    const stopSensors = onValue(
      ref(db, "sensorData"),
      (snapshot) => {
        if (isFirst) {
          isFirst = false;
          return;
        }
        const reading = parseReading(snapshot.val());
        if (!reading) return;
        const sample: SensorSample = { ...reading, timestamp: Date.now(), ...rejectedValues(snapshot.val(), reading) };
        // The pulse sensor often misses a reading. The cards keep its last valid
        // value for a moment; the recorded sample itself is never filled in.
        for (const key of ["hr", "spo2"] as const) {
          if (sample[key] !== null) lastValid[key] = { value: sample[key], timestamp: sample.timestamp };
        }
        const held = (key: "hr" | "spo2") =>
          sample.timestamp - lastValid[key].timestamp <= SCAN_CONFIG.displayHoldMs ? lastValid[key].value : null;
        setLatest({ ...sample, hr: held("hr"), spo2: held("spo2") });
        setIsFresh(true);
        clearTimeout(staleTimer);
        staleTimer = setTimeout(() => setIsFresh(false), SCAN_CONFIG.staleAfterMs);
        onSampleRef.current?.(sample);
      },
      (error) => {
        console.error("sensorData subscription failed:", error);
        setFailed(true);
      },
    );

    return () => {
      clearTimeout(staleTimer);
      stopConnection();
      stopSensors();
    };
  }, []);

  const status: SensorStatus = !db ? "not-configured"
    : failed ? "error"
    : !connected ? "connecting"
    : isFresh ? "live" : "waiting";

  /** The current reading, or null when the device is not actively sending. */
  return { reading: status === "live" ? latest : null, status };
};
