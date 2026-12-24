import { useState } from "react";
import { format, parseISO } from "date-fns";
import { FlaskConical, Minus, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  addMeasurement, HORMONES, parseHormoneInput, readingsOf, TESTS, toCycle, trendOf, UNITS,
  type HormoneId, type HormoneReading, type HormoneValues, type SalivaData, type TestId,
} from "@/utils/salivaTests";

interface Props extends SalivaData {
  cycleStart: string | null;
  disabled: boolean;
}

type Form = { testId: TestId; values: Record<HormoneId, { text: string; unit: string }> };

const SELECT = "h-12 w-full rounded-xl border-2 border-input bg-background px-3 text-sm";
const SOURCE_TEXT = { manual: "Entered manually", reader: "From reader" };

/** Points are real measurements only, in the unit of the latest one. */
const TrendChart = ({ readings, color, name }: { readings: HormoneReading[]; color: string; name: string }) => {
  const unit = readings[readings.length - 1].unit;
  const points = readings.filter((r) => r.unit === unit);
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const [start, end] = [points[0].collectedAt, points[points.length - 1].collectedAt];
  const x = (t: number) => 8 + ((t - start) / (end - start || 1)) * 224;
  const y = (v: number) => (max === min ? 35 : 60 - ((v - min) / (max - min)) * 50);

  return (
    <div className="p-3 rounded-xl bg-muted/50">
      <p className="text-xs font-semibold mb-1">{name} <span className="font-normal text-muted-foreground">({unit})</span></p>
      <svg viewBox="0 0 240 70" role="img" aria-label={`${name}: ${values.join(", ")} ${unit}`} className="w-full h-auto">
        <polyline points={points.map((p) => `${x(p.collectedAt)},${y(p.value)}`).join(" ")} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((p) => (
          <circle key={p.collectedAt} cx={x(p.collectedAt)} cy={y(p.value)} r="4.5" fill={color}>
            <title>{`${format(p.collectedAt, "d MMM yyyy")}: ${p.value} ${unit}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{format(start, "d MMM")}</span>
        <span>Range {min}–{max}</span>
        <span>{format(end, "d MMM")}</span>
      </div>
    </div>
  );
};

const HormoneDashboard = ({ cycleStart, cycles, measurements, disabled }: Props) => {
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [viewed, setViewed] = useState<string | null>(null);

  const collected = cycleStart ? toCycle(cycles[cycleStart]).collected : {};
  const collectedTests = TESTS.filter((t) => collected[t.id] !== undefined);
  const history = [...new Set([...Object.keys(cycles), ...(cycleStart ? [cycleStart] : [])])].sort().reverse();
  const shownCycle = viewed ?? cycleStart;
  const shownDays = toCycle(shownCycle ? cycles[shownCycle] : undefined).days;
  const series = HORMONES.map((h) => ({ ...h, readings: readingsOf(measurements, h.id) }));
  const charted = series.filter(({ readings }) => {
    const last = readings[readings.length - 1];
    return last && readings.filter((r) => r.unit === last.unit).length >= 2;
  });

  const openForm = (testId: TestId) => setForm({
    testId,
    values: Object.fromEntries(series.map((h) => {
      const own = readingsOf(measurements.filter((m) => m.cycleStart === cycleStart && m.testId === testId), h.id)[0];
      return [h.id, { text: own ? String(own.value) : "", unit: own?.unit ?? h.readings[h.readings.length - 1]?.unit ?? "" }];
    })) as Form["values"],
  });

  const submit = async () => {
    if (!form || !cycleStart) return;
    const values: HormoneValues = {};
    for (const h of HORMONES) {
      const { text, unit } = form.values[h.id];
      const value = parseHormoneInput(text);
      if (value === null) continue;
      if (value === "invalid") return void toast.error(`${h.name} must be a number of 0 or more.`);
      if (!unit) return void toast.error(`Choose the unit shown on the reader for ${h.name}.`);
      values[h.id] = { value, unit };
    }
    if (!Object.keys(values).length) return void toast.error("Enter at least one hormone value.");

    setSaving(true);
    try {
      await addMeasurement({ cycleStart, testId: form.testId, collectedAt: collected[form.testId]!, source: "manual", values });
      toast.success("Hormone values saved");
      setForm(null);
    } catch (error) {
      console.error("Could not save hormone values:", error);
      toast.error("Firebase did not confirm the values were saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-xl">
            <FlaskConical className="w-5 h-5 text-coral" />
            Your Hormone Measurements
          </CardTitle>
          <Button
            variant="outline" size="sm" disabled={disabled || !collectedTests.length}
            onClick={() => openForm(collectedTests[collectedTests.length - 1].id)}
          >
            <Plus className="w-3 h-3 mr-1" />
            Enter values
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">Four-hormone multiplex saliva analysis</p>
        <p className="text-xs text-muted-foreground">
          Reader not connected. {collectedTests.length ? "Type in the values your reader shows." : "Mark a sample as collected above, then enter its values here."}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          {series.map(({ id, name, short, color, readings }) => {
            const [latest, previous] = [readings[readings.length - 1], readings[readings.length - 2]];
            const trend = trendOf(readings);
            const TrendIcon = trend === "Increasing" ? TrendingUp : trend === "Decreasing" ? TrendingDown : Minus;
            return (
              <div key={id} data-hormone={id} className="p-4 rounded-2xl border-2 border-rose-medium/20 bg-gradient-to-br from-card to-rose-light/30">
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-9 h-9 rounded-full text-white text-sm font-bold flex items-center justify-center" style={{ backgroundColor: color }}>{short}</span>
                  <span className="font-semibold">{name}</span>
                </div>
                {latest ? (
                  <p className="text-3xl font-display font-bold">{latest.value} <span className="text-sm font-normal text-muted-foreground">{latest.unit}</span></p>
                ) : (
                  <p className="text-xl font-display font-bold text-muted-foreground">Not yet tested</p>
                )}
                <dl className="mt-3 space-y-1 text-xs">
                  {[
                    ["Collected", latest ? format(latest.collectedAt, "d MMM yyyy") : "—"],
                    ["Previous", previous ? `${previous.value} ${previous.unit}` : "—"],
                    ["Source", latest ? SOURCE_TEXT[latest.source] : "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-xs font-semibold">
                  <TrendIcon className="w-3 h-3" /> {trend}
                </p>
              </div>
            );
          })}
        </div>

        {charted.length > 0 && (
          <div>
            <p className="font-semibold mb-3">Hormone trends</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {charted.map((h) => <TrendChart key={h.id} readings={h.readings} color={h.color} name={h.name} />)}
            </div>
          </div>
        )}

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <p className="font-semibold">Collection history</p>
            {history.length > 1 && (
              <select aria-label="Cycle" className="h-9 rounded-xl border-2 border-input bg-background px-2 text-sm" value={shownCycle ?? ""} onChange={(e) => setViewed(e.target.value)}>
                {history.map((start) => <option key={start} value={start}>Cycle from {format(parseISO(start), "d MMM yyyy")}</option>)}
              </select>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  {["Test", "Cycle Day", ...HORMONES.map((h) => h.name)].map((h) => <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {TESTS.map((t) => {
                  const entries = measurements.filter((m) => m.cycleStart === shownCycle && m.testId === t.id);
                  return (
                    <tr key={t.id} className="border-b border-border/60 last:border-0 align-top">
                      <td className="py-3 pr-3 font-bold whitespace-nowrap">
                        {t.label}
                        {entries.length > 1 && (
                          <details className="font-normal text-xs text-muted-foreground">
                            <summary className="cursor-pointer">{entries.length} entries</summary>
                            {entries.map((m) => (
                              <p key={m.id} className="whitespace-normal py-1">
                                {format(m.recordedAt, "d MMM, h:mm a")}: {HORMONES.filter((h) => m.values[h.id]).map((h) => `${h.short} ${m.values[h.id]!.value} ${m.values[h.id]!.unit}`).join(", ")}
                              </p>
                            ))}
                          </details>
                        )}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">Day {shownDays[t.id]}</td>
                      {HORMONES.map((h) => {
                        const reading = readingsOf(entries, h.id)[0];
                        return (
                          <td key={h.id} className="py-3 pr-3 whitespace-nowrap">
                            {reading ? <>{reading.value} <span className="text-xs text-muted-foreground">{reading.unit}</span></> : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Values are shown as recorded, without reference ranges, and do not affect your scan flag. Ask your doctor to interpret them.
        </p>
      </CardContent>

      <Dialog open={!!form} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Enter hormone values</DialogTitle>
            <DialogDescription>
              Copy the values and units from the reader. Leave a hormone blank if it was not measured. Earlier entries are kept.
            </DialogDescription>
          </DialogHeader>
          {form && (
            <div className="space-y-3">
              <label className="text-sm font-medium space-y-1 block">
                Sample
                <select className={SELECT} value={form.testId} onChange={(e) => openForm(e.target.value as TestId)}>
                  {collectedTests.map((t) => <option key={t.id} value={t.id}>{t.label}, collected {format(collected[t.id]!, "d MMM, h:mm a")}</option>)}
                </select>
              </label>
              {HORMONES.map((h) => {
                const field = form.values[h.id];
                const change = (patch: Partial<typeof field>) => setForm({ ...form, values: { ...form.values, [h.id]: { ...field, ...patch } } });
                return (
                  <div key={h.id} className="grid grid-cols-[1fr_8rem] gap-2">
                    <label className="text-sm font-medium space-y-1 block">
                      {h.name}
                      <Input inputMode="decimal" placeholder="Not measured" value={field.text} onChange={(e) => change({ text: e.target.value })} />
                    </label>
                    <label className="text-sm font-medium space-y-1 block">
                      Unit
                      <select aria-label={`${h.name} unit`} className={SELECT} value={field.unit} onChange={(e) => change({ unit: e.target.value })}>
                        <option value="">Choose</option>
                        {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </label>
                  </div>
                );
              })}
            </div>
          )}
          <DialogFooter>
            <Button variant="gradient" onClick={submit} disabled={saving}>Save values</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default HormoneDashboard;
