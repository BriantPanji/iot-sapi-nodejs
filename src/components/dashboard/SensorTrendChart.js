import { ADC_MAX } from "@/lib/protocol";
import { MAX_HISTORY } from "@/hooks/useSapiTelemetry";
import { formatTime } from "./format";

const Y_TICKS = [4095, 3072, 2048, 1024, 0];

const CHART = {
  width: 640,
  height: 220,
  padTop: 14,
  padRight: 16,
  padBottom: 24,
  padLeft: 44,
};

export default function SensorTrendChart({ history, threshold }) {
  const plotW = CHART.width - CHART.padLeft - CHART.padRight;
  const plotH = CHART.height - CHART.padTop - CHART.padBottom;

  const yFor = (val) => {
    const ratio = Math.min(1, Math.max(0, val / ADC_MAX));
    return CHART.padTop + (1 - ratio) * plotH;
  };

  let sessionMin = null;
  let sessionMax = null;
  let sessionSum = 0;
  for (let i = 0; i < history.length; i++) {
    const v = history[i].value;
    if (sessionMin === null || v < sessionMin) sessionMin = v;
    if (sessionMax === null || v > sessionMax) sessionMax = v;
    sessionSum += v;
  }
  const sessionAvg =
    history.length > 0 ? Math.round(sessionSum / history.length) : null;

  const thresholdY = yFor(threshold);
  const count = history.length;

  let linePoints = "";
  let areaPoints = "";
  let lastPoint = null;

  if (count > 0) {
    const coords = history.map((item, idx) => {
      const x =
        count === 1
          ? CHART.padLeft + plotW
          : CHART.padLeft + (idx / (count - 1)) * plotW;
      const y = yFor(item.value);
      return { x, y };
    });

    linePoints = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const baselineY = (CHART.padTop + plotH).toFixed(1);
    const firstX = coords[0].x.toFixed(1);
    const lastX = coords[coords.length - 1].x.toFixed(1);
    areaPoints = `${firstX},${baselineY} ${linePoints} ${lastX},${baselineY}`;
    lastPoint = coords[coords.length - 1];
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Tren Pembacaan Sensor (Realtime)
          </h2>
          <p className="text-xs text-slate-500">
            Hingga {MAX_HISTORY} sampel terakhir pada sesi browser ini
          </p>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs text-slate-500">
          <span>
            Min: <strong className="text-slate-800">{sessionMin ?? "—"}</strong>
          </span>
          <span>
            Rata-rata: <strong className="text-slate-800">{sessionAvg ?? "—"}</strong>
          </span>
          <span>
            Maks: <strong className="text-slate-800">{sessionMax ?? "—"}</strong>
          </span>
        </div>
      </div>

      <div className="px-4 py-4">
        <svg
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label="Grafik tren nilai sensor ADC terhadap threshold"
          className="h-56 w-full select-none"
        >
          {Y_TICKS.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={CHART.padLeft}
                  y1={y.toFixed(1)}
                  x2={CHART.width - CHART.padRight}
                  y2={y.toFixed(1)}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={CHART.padLeft - 8}
                  y={(y + 3.5).toFixed(1)}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <rect
            x={CHART.padLeft}
            y={CHART.padTop}
            width={plotW}
            height={(thresholdY - CHART.padTop).toFixed(1)}
            fill="#dc2626"
            fillOpacity="0.06"
          />

          <line
            x1={CHART.padLeft}
            y1={thresholdY.toFixed(1)}
            x2={CHART.width - CHART.padRight}
            y2={thresholdY.toFixed(1)}
            stroke="#1d4ed8"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <text
            x={CHART.width - CHART.padRight}
            y={(thresholdY - 5).toFixed(1)}
            textAnchor="end"
            className="fill-blue-700 font-mono text-[10px] font-medium"
          >
            Threshold {threshold} (Api jika &gt; {threshold})
          </text>

          {count > 1 ? (
            <polygon points={areaPoints} fill="#2563eb" fillOpacity="0.07" />
          ) : null}
          {count > 1 ? (
            <polyline
              points={linePoints}
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.75"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null}
          {lastPoint ? (
            <circle
              cx={lastPoint.x.toFixed(1)}
              cy={lastPoint.y.toFixed(1)}
              r="3.5"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2"
            />
          ) : null}

          {count === 0 ? (
            <text
              x={(CHART.padLeft + plotW / 2).toFixed(1)}
              y={(CHART.padTop + plotH / 2).toFixed(1)}
              textAnchor="middle"
              className="fill-slate-400 text-xs"
            >
              Menunggu data telemetri dari ESP32...
            </text>
          ) : null}

          {count > 0 ? (
            <>
              <text
                x={CHART.padLeft}
                y={CHART.height - 6}
                textAnchor="start"
                className="fill-slate-400 font-mono text-[10px]"
              >
                {formatTime(history[0].at)}
              </text>
              <text
                x={CHART.width - CHART.padRight}
                y={CHART.height - 6}
                textAnchor="end"
                className="fill-slate-400 font-mono text-[10px]"
              >
                {formatTime(history[count - 1].at)}
              </text>
            </>
          ) : null}
        </svg>
      </div>
    </section>
  );
}
