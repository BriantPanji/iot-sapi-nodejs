const FLAME_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
    className="h-5 w-5 text-red-600"
  >
    <path d="M10.8 2.2c.2 2.1-.9 3.6-2 4.9-1.1 1.3-2.3 2.7-2.3 5a3.5 3.5 0 0 0 7 0c0-1.4-.6-2.5-1.3-3.5-.3 1-.9 1.6-1.7 1.8.6-1.4.4-3.1-.3-4.6-.3-.6-.6-1.2-.5-2.1 0-.4.1-.9.3-1.3.3-.2.7-.3.8-.2ZM10 18a5.5 5.5 0 0 1-5.5-5.5c0-3 1.7-4.8 3-6.3 1-1.1 1.7-2.1 1.8-3.8a.5.5 0 0 1 .8-.4c2.4 1.6 4.4 4.4 5.1 7.6.2 1 .3 1.9.3 2.9A5.5 5.5 0 0 1 10 18Z" />
  </svg>
);

export default function AlarmBanner({
  threshold,
  audioBlocked,
  controlsDisabled,
  busyAlarm,
  onUnlockAudio,
  onToggleAlarm,
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 border-l-4 border-l-red-600 bg-red-50 px-4 py-3"
    >
      <div className="flex items-start gap-3">
        <span className="sapi-flame-flicker mt-0.5 inline-flex shrink-0">
          {FLAME_ICON}
        </span>
        <div>
          <p className="text-sm font-semibold text-red-900">
            ALARM AKTIF — API TERDETEKSI
          </p>
          <p className="text-xs text-red-700">
            Pembacaan sensor melebihi threshold ({threshold} ADC) atau LED alarm diaktifkan secara manual.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {audioBlocked ? (
          <button
            type="button"
            onClick={onUnlockAudio}
            className="rounded border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-800 hover:bg-orange-100"
          >
            Aktifkan Suara
          </button>
        ) : null}
        <button
          type="button"
          disabled={controlsDisabled || busyAlarm}
          onClick={onToggleAlarm}
          className="rounded border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busyAlarm ? "Mengirim..." : "Matikan Alarm"}
        </button>
      </div>
    </div>
  );
}
