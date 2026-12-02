import { ADC_MAX, ADC_MIN, TOPICS } from "@/lib/protocol";

const NUDGE_STEPS = [-100, -50, 50, 100];

export default function ControlSidebar({
  threshold,
  alarm,
  controlsDisabled,
  busyAlarm,
  onStartDragging,
  onSliderChange,
  onSliderCommit,
  onNudgeThreshold,
  onToggleAlarm,
}) {
  return (
    <div className="space-y-6 lg:col-span-4">
      <section className="rounded-md border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <label
            htmlFor="threshold-slider"
            className="text-sm font-semibold text-slate-900"
          >
            Atur Threshold
          </label>
          <span className="font-mono text-sm font-semibold tabular-nums text-blue-700">
            {threshold} ADC
          </span>
        </div>

        <input
          id="threshold-slider"
          type="range"
          min={ADC_MIN}
          max={ADC_MAX}
          step={10}
          value={threshold}
          disabled={controlsDisabled}
          onPointerDown={onStartDragging}
          onChange={(e) => onSliderChange(Number(e.target.value))}
          onPointerUp={(e) => onSliderCommit(Number(e.target.value))}
          onKeyUp={(e) => onSliderCommit(Number(e.target.value))}
          className="sapi-slider"
        />

        <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-400">
          <span>{ADC_MIN}</span>
          <span>{ADC_MAX}</span>
        </div>

        <div className="mt-4 grid grid-cols-4 divide-x divide-slate-200 overflow-hidden rounded border border-slate-200">
          {NUDGE_STEPS.map((delta) => (
            <button
              key={delta}
              type="button"
              disabled={controlsDisabled}
              onClick={() => onNudgeThreshold(delta)}
              className="bg-white py-1.5 font-mono text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Topic MQTT: <code className="font-mono text-slate-700">{TOPICS.threshold}</code>
        </p>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Alarm Board (LED)</h2>
        <p className="mt-1 text-xs text-slate-500">
          Kontrol manual LED indikator alarm pada board ESP32.
        </p>

        <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex justify-between">
            <dt className="text-slate-500">Status LED</dt>
            <dd className={`font-medium ${alarm ? "text-red-700" : "text-slate-800"}`}>
              {alarm ? "Menyala" : "Mati"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Topic Kontrol</dt>
            <dd className="font-mono text-slate-700">{TOPICS.alarmSet}</dd>
          </div>
        </dl>

        <button
          type="button"
          disabled={controlsDisabled || busyAlarm}
          onClick={onToggleAlarm}
          className={`mt-4 w-full rounded px-4 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            alarm
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {busyAlarm
            ? "Mengirim..."
            : alarm
              ? "Matikan LED Alarm"
              : "Nyalakan LED Alarm"}
        </button>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Informasi Telemetri</h2>
        <dl className="mt-3 divide-y divide-slate-100 text-xs">
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Skala Tampilan</dt>
            <dd className="font-mono text-slate-800">0 (Aman) – 4095 (Api)</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Resolusi ADC</dt>
            <dd className="font-mono text-slate-800">
              {ADC_MIN} – {ADC_MAX} (12-bit)
            </dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Topic Sensor</dt>
            <dd className="font-mono text-slate-800">{TOPICS.sensorValue}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Topic Status Alarm</dt>
            <dd className="font-mono text-slate-800">{TOPICS.alarmState}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-slate-500">Transport</dt>
            <dd className="font-mono text-slate-800">MQTT → SSE</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
