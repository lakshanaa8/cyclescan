import { useEffect, useMemo, useState } from "react";
import { cycleStartFromProfile, subscribeSaliva, toCycle, type SalivaData } from "@/utils/salivaTests";

const EMPTY: SalivaData = { activeCycle: null, cycles: {}, measurements: [] };

export const useSalivaTests = () => {
  const [data, setData] = useState<SalivaData>(EMPTY);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const fail = (error: unknown) => {
      console.error("Could not load saliva tests:", error);
      setState("failed");
    };
    try {
      return subscribeSaliva((next) => { setData(next); setState("ready"); }, fail);
    } catch (error) {
      fail(error);
    }
  }, []);

  const suggestedStart = useMemo(cycleStartFromProfile, []);
  const cycleStart = data.activeCycle ?? suggestedStart;
  const cycle = useMemo(() => toCycle(cycleStart ? data.cycles[cycleStart] : undefined), [data, cycleStart]);

  return { ...data, cycleStart, cycle, state };
};
