import { formatTime } from "./format";

function ConnectionIndicator({ label, ok }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-[2px] ${
          ok ? "bg-emerald-600" : "bg-red-500"
        }`}
      />
      <span className="text-slate-500">{label}</span>
      <span className={`font-medium ${ok ? "text-slate-800" : "text-red-700"}`}>
        {ok ? "Terhubung" : "Terputus"}
      </span>
    </div>
  );
}

export default function TopBar({
  alarm,
  sseConnected,
  mqttConnected,
  soundEnabled,
  onToggleSound,
  updatedAt,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className={`flex h-7 w-7 items-center justify-center rounded font-mono text-xs font-bold text-white transition-colors ${
              alarm ? "bg-red-600" : "bg-slate-900"
            }`}
          >
            S
          </div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-sm font-semibold tracking-tight text-slate-900">
              SAPI
            </h1>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="hidden text-xs text-slate-500 sm:inline">
              Dashboard Monitoring Sensor Api ESP32
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 divide-x divide-slate-200">
          <div className="flex items-center gap-4">
            <ConnectionIndicator label="SSE" ok={sseConnected} />
            <ConnectionIndicator label="MQTT" ok={mqttConnected} />
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className="pl-4 text-xs text-slate-600 transition-colors hover:text-slate-900"
          >
            Suara:{" "}
            <span
              className={`font-medium ${
                soundEnabled ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {soundEnabled ? "Aktif" : "Bisu"}
            </span>
          </button>
          <div className="hidden pl-4 font-mono text-xs text-slate-500 md:block">
            Update: <span className="text-slate-800">{formatTime(updatedAt)}</span>
          </div>
        </div>
      </div>

      {alarm ? (
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-red-600 via-orange-500 to-red-600"
        />
      ) : null}
    </header>
  );
}
