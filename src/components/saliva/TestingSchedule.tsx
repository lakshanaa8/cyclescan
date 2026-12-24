import { useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { CalendarDays, Check, Pencil, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  plannedDate, saveCollection, saveCyclePlan, TESTS, testStatus, undoCollection,
  type Measurement, type SalivaCycle, type TestId, type TestStatus,
} from "@/utils/salivaTests";

interface Props {
  cycleStart: string | null;
  cycle: SalivaCycle;
  measurements: Measurement[];
  disabled: boolean;
}

const STATUS_STYLE: Record<TestStatus, string> = {
  Completed: "bg-teal/20 text-foreground",
  Upcoming: "bg-purple-100 text-purple-800",
  Missed: "bg-coral/20 text-foreground",
};

const TestingSchedule = ({ cycleStart, cycle, measurements, disabled }: Props) => {
  const [collecting, setCollecting] = useState<TestId | null>(null);
  const [collectedAt, setCollectedAt] = useState("");
  const [plan, setPlan] = useState<{ start: string; days: Record<TestId, string> } | null>(null);
  const [saving, setSaving] = useState(false);

  const completed = TESTS.filter((t) => cycle.collected[t.id] !== undefined).length;
  const collectingTest = TESTS.find((t) => t.id === collecting);

  const save = async (work: () => Promise<void>, message: string, close: () => void) => {
    setSaving(true);
    try {
      await work();
      toast.success(message);
      close();
    } catch (error) {
      console.error("Could not save the saliva schedule:", error);
      toast.error("Firebase did not confirm the change. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const openPlan = () => setPlan({
    start: cycleStart ?? "",
    days: Object.fromEntries(TESTS.map((t) => [t.id, String(cycle.days[t.id])])) as Record<TestId, string>,
  });

  const submitPlan = () => {
    if (!plan) return;
    if (!plan.start || plan.start > format(new Date(), "yyyy-MM-dd")) {
      toast.error("Enter the first day of your last period. It cannot be in the future.");
      return;
    }
    const days = TESTS.map((t) => Number(plan.days[t.id]));
    if (days.some((d, i) => !Number.isInteger(d) || d < 1 || d > 60 || (i > 0 && d <= days[i - 1]))) {
      toast.error("Cycle days must be whole numbers from 1 to 60, each later than the one before.");
      return;
    }
    const parsed = Object.fromEntries(TESTS.map((t, i) => [t.id, days[i]])) as Record<TestId, number>;
    void save(() => saveCyclePlan(plan.start, parsed), "Schedule updated", () => setPlan(null));
  };

  const openCollect = (id: TestId) => {
    if (!cycleStart) {
      openPlan();
      return;
    }
    setCollectedAt(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    setCollecting(id);
  };

  const submitCollect = () => {
    if (!collecting || !cycleStart) return;
    const time = new Date(collectedAt).getTime();
    if (!(time <= Date.now() && time >= parseISO(cycleStart).getTime())) {
      toast.error("The collection time must be within this cycle and not in the future.");
      return;
    }
    void save(() => saveCollection(cycleStart, cycle, collecting, time), "Sample collection recorded", () => setCollecting(null));
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-xl">
            <CalendarDays className="w-5 h-5 text-purple-500" />
            Your Saliva Testing Schedule
          </CardTitle>
          <Button variant="outline" size="sm" onClick={openPlan} disabled={disabled}>
            <Pencil className="w-3 h-3 mr-1" />
            Adjust to my cycle
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          {cycleStart
            ? `Cycle starting ${format(parseISO(cycleStart), "d MMM yyyy")}`
            : "Add the first day of your last period to see your test dates."}
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-5">
          <p className="text-sm font-semibold mb-2">{completed}/{TESTS.length} Tests Completed</p>
          <div className="flex gap-1.5" role="progressbar" aria-label="Saliva tests completed" aria-valuemin={0} aria-valuemax={TESTS.length} aria-valuenow={completed}>
            {TESTS.map((t) => (
              <div key={t.id} className={cn("h-2.5 flex-1 rounded-full", cycle.collected[t.id] !== undefined ? "gradient-primary" : "bg-muted")} />
            ))}
          </div>
        </div>

        <table className="w-full text-sm block md:table">
          <thead className="hidden md:table-header-group">
            <tr className="text-left text-xs text-muted-foreground border-b border-border">
              {["Test", "Cycle Day", "Phase and Purpose", "Status", "Collected"].map((h) => (
                <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {TESTS.map((t) => {
              const status = testStatus(cycleStart, cycle, t.id);
              const collected = cycle.collected[t.id];
              const hasValues = measurements.some((m) => m.cycleStart === cycleStart && m.testId === t.id);
              return (
                <tr key={t.id} className="block md:table-row rounded-xl md:rounded-none bg-rose-light/20 md:bg-transparent p-4 md:p-0 mb-3 md:mb-0 md:border-b border-border/60 last:border-0">
                  <td className="block md:table-cell md:py-3 pr-3 font-bold whitespace-nowrap">{t.label}</td>
                  <td className="block md:table-cell md:py-3 pr-3 whitespace-nowrap">
                    Day {cycle.days[t.id]}
                    {cycleStart && <span className="text-xs text-muted-foreground ml-2 md:ml-0 md:block">{format(plannedDate(cycleStart, cycle.days[t.id]), "d MMM")}</span>}
                  </td>
                  <td className="block md:table-cell md:py-3 pr-3">
                    <span className="font-medium">{t.phase}</span>
                    <span className="block text-xs text-muted-foreground">{t.purpose}</span>
                  </td>
                  <td className="inline-block md:table-cell mt-2 md:mt-0 md:py-3 pr-3">
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", STATUS_STYLE[status])}>{status}</span>
                  </td>
                  <td className="block md:table-cell mt-3 md:mt-0 md:py-3">
                    {collected !== undefined ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs">
                          {format(collected, "d MMM yyyy, h:mm a")}
                          <span className="block text-muted-foreground">
                            Cycle day {differenceInCalendarDays(collected, parseISO(cycleStart!)) + 1}
                          </span>
                        </span>
                        {!hasValues && (
                          <button
                            aria-label={`Undo ${t.label}`}
                            title="Undo"
                            disabled={disabled || saving}
                            onClick={() => save(() => undoCollection(cycleStart!, t.id), `${t.label} is no longer marked as collected`, () => undefined)}
                            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground"
                          >
                            <Undo2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <Button variant="outline" size="sm" disabled={disabled} onClick={() => openCollect(t.id)}>
                        <Check className="w-3 h-3 mr-1" />
                        Sample collected
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted-foreground">
          These days are the current CycleScan project protocol, not a universal medical schedule.
        </p>
      </CardContent>

      <Dialog open={!!collectingTest} onOpenChange={(open) => !open && setCollecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{collectingTest?.label}: sample collected</DialogTitle>
            <DialogDescription>Confirm only if you have actually collected this saliva sample.</DialogDescription>
          </DialogHeader>
          <label className="text-sm font-medium space-y-2 block">
            Collection date and time
            <Input type="datetime-local" value={collectedAt} onChange={(e) => setCollectedAt(e.target.value)} />
          </label>
          <DialogFooter>
            <Button variant="gradient" onClick={submitCollect} disabled={saving}>Yes, I collected it</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!plan} onOpenChange={(open) => !open && setPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust to my cycle</DialogTitle>
            <DialogDescription>A new first day starts a new set of five tests. Earlier cycles stay in your history.</DialogDescription>
          </DialogHeader>
          {plan && (
            <div className="space-y-4">
              <label className="text-sm font-medium space-y-2 block">
                First day of last period
                <Input type="date" value={plan.start} onChange={(e) => setPlan({ ...plan, start: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {TESTS.map((t) => (
                  <label key={t.id} className="text-xs font-medium space-y-1 block">
                    {t.label} day
                    <Input type="number" min={1} max={60} value={plan.days[t.id]} onChange={(e) => setPlan({ ...plan, days: { ...plan.days, [t.id]: e.target.value } })} />
                  </label>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="gradient" onClick={submitPlan} disabled={saving}>Save schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default TestingSchedule;
