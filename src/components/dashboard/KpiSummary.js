import { ADC_MAX } from "@/lib/protocol";
import { formatTime } from "./format";

function KpiCard({
  label,
  value,
  unit,
  subtext,
  valueClassName = "text-slate-900",
  cardClassName = "border-slate-200 bg-white",
}) {
  return (
    <div className={`rounded-md border p-4 transition-colors ${cardClassName}`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className={`text-2xl font-semibold tracking-tight tabular-nums ${valueClassName}`}>
          {value}
        </span>
        {unit ? <span className="font-mono text-xs text-slate-500">{unit}</span> : null}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{subtext}</p>
    </div>
  );
}

export default function KpiSummary({
  displayValue,
  threshold,
  alarm,
  mqttConnected,
  updatedAt,
}) {
  const delta = displayValue === null ? null : displayValue - threshold;
  const sensorSubtext =
    delta === null
      ? "Menunggu pembacaan dari ESP32"
      : delta > 0
        ? `+${delta} di atas batas (zona api)`
        : `${delta} di bawah batas (aman)`;

  return (
    <section
      aria-label="Ringkasan Metrik"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <KpiCard
        label="Nilai Sensor Terbaru"
        value={displayValue === null ? "—" : displayValue}
        unit={`/ ${ADC_MAX} ADC`}
        subtext={sensorSubtext}
      />
      <KpiCard
        label="Status Alarm Digital"
        value={alarm ? "API TERDETEKSI" : "AMAN"}
        valueClassName={alarm ? "text-red-600" : "text-emerald-700"}
        cardClassName={
          alarm ? "border-red-300 bg-red-50/40" : "border-slate-200 bg-white"
        }
        subtext={alarm ? "LED alarm ESP32 menyala" : "Kondisi normal / standby"}
      />
      <KpiCard
        label="Threshold Aktif"
        value={threshold}
        unit="ADC"
        valueClassName="text-blue-700"
        subtext={`Api terdeteksi jika nilai > ${threshold}`}
      />
      <KpiCard
        label="Update Terakhir"
        value={formatTime(updatedAt)}
        subtext={
          mqttConnected ? "Broker MQTT terhubung" : "Menunggu koneksi broker MQTT"
        }
      />
    </section>
  );
}
