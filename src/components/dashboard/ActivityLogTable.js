import { formatTime } from "./format";

export default function ActivityLogTable({ logs }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-slate-900">Log Aktivitas Sesi</h2>
        <span className="font-mono text-xs text-slate-400">{logs.length} entri</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
              <th className="px-5 py-2.5 font-medium">Waktu</th>
              <th className="px-5 py-2.5 font-medium">Kejadian</th>
              <th className="px-5 py-2.5 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-center text-slate-400">
                  Belum ada aktivitas pada sesi ini.
                </td>
              </tr>
            ) : (
              logs.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap px-5 py-2.5 font-mono text-slate-500">
                    {formatTime(entry.at)}
                  </td>
                  <td
                    className={`whitespace-nowrap px-5 py-2.5 font-medium ${
                      entry.severity === "alarm"
                        ? "text-red-700"
                        : entry.severity === "safe"
                          ? "text-emerald-700"
                          : entry.severity === "info"
                            ? "text-blue-700"
                            : "text-slate-800"
                    }`}
                  >
                    {entry.event}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-slate-600">
                    {entry.detail}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
