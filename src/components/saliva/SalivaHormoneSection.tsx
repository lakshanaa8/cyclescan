import type { useSalivaTests } from "@/hooks/useSalivaTests";
import CollectionGuide from "./CollectionGuide";
import HormoneDashboard from "./HormoneDashboard";
import TestingSchedule from "./TestingSchedule";
import TestingWorkflow from "./TestingWorkflow";

const SalivaHormoneSection = ({ saliva }: { saliva: ReturnType<typeof useSalivaTests> }) => {
  const { state, activeCycle, cycleStart, cycle, cycles, measurements } = saliva;
  const disabled = state !== "ready";

  return (
    <section className="mb-6 space-y-6 animate-fade-in-up delay-300" aria-labelledby="saliva-heading">
      <div className="gradient-primary rounded-2xl p-6 text-center shadow-card">
        <h2 id="saliva-heading" className="font-display text-2xl font-bold text-primary-foreground mb-2">
          SALIVA-BASED HORMONE TESTING
        </h2>
        <p className="text-primary-foreground">
          Track four key reproductive and stress-related hormones through periodic morning saliva analysis.
        </p>
      </div>
      {state === "failed" && (
        <p className="p-4 rounded-xl bg-coral/10 border border-coral text-sm" role="alert">
          Your saliva tests could not be loaded from Firebase, so changes are turned off. Check your connection and refresh.
        </p>
      )}
      <CollectionGuide />
      <TestingSchedule cycleStart={cycleStart} cycle={cycle} measurements={measurements} disabled={disabled} />
      <TestingWorkflow />
      <HormoneDashboard activeCycle={activeCycle} cycleStart={cycleStart} cycles={cycles} measurements={measurements} disabled={disabled} />
    </section>
  );
};

export default SalivaHormoneSection;
