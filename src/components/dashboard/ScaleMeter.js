import { ADC_MAX, ADC_MIN } from "@/lib/protocol";

const SCALE_TICKS = [0, 1024, 2048, 3072, 4095];

export default function ScaleMeter({ displayValue, threshold, alarm }) {
  const valuePct =
    displayValue === null
      ? 0
      : Math.min(100, Math.max(0, (displayValue / ADC_MAX) * 100));
  const thresholdPct = Math.min(100, Math.max(0, (threshold / ADC_MAX) * 100));
  const inFireZone = alarm || (displayValue !== null && displayValue > threshold);

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Skala Pembacaan vs Threshold
        </h2>
        <div className="font-mono text-xs text-slate-500">
          Sensor: <strong className="text-slate-900">{displayValue ?? "—"}</strong> ·
          Batas: <strong className="text-blue-700">{threshold}</strong>
        </div>
      </div>

      <div className="relative h-3 w-full overflow-hidden rounded-[3px] bg-slate-100">
        <div
          className="absolute inset-y-0 right-0 bg-red-100"
          style={{ left: `${thresholdPct}%` }}
        />
        <div
          className={`relative h-full rounded-[3px] transition-all duration-150 ${
            inFireZone ? "bg-red-600" : "bg-slate-800"
          }`}
          style={{ width: `${valuePct}%` }}
        />
        <div
          title={`Threshold: ${threshold}`}
          className="absolute inset-y-0 w-0.5 bg-blue-600"
          style={{ left: `${thresholdPct}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-400">
        {SCALE_TICKS.map((tick) => (
          <span key={tick}>
            {tick === ADC_MIN
              ? `${tick} (Aman)`
              : tick === ADC_MAX
                ? `${tick} (Api)`
                : tick}
          </span>
        ))}
      </div>
    </section>
  );
}
