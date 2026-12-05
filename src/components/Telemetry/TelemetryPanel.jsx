const BATT_CURVE = [
  { v: 21.0, pct: 0 },
  { v: 23.0, pct: 60 },
  { v: 24.4, pct: 100 },
]

function battPercent(v) {
  if (!Number.isFinite(v)) return 0
  const first = BATT_CURVE[0]
  const last = BATT_CURVE[BATT_CURVE.length - 1]
  if (v <= first.v) return first.pct
  if (v >= last.v) return last.pct
  for (let i = 1; i < BATT_CURVE.length; i++) {
    const a = BATT_CURVE[i - 1]
    const b = BATT_CURVE[i]
    if (v <= b.v) {
      const t = (v - a.v) / (b.v - a.v)
      return a.pct + t * (b.pct - a.pct)
    }
  }
  return last.pct
}

function fmtTs(ts) {
  if (!ts) return '--'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return '--'
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function TelemetryPanel({ data, lowLimit, batteryV }) {
  const battery = Number.isFinite(data?.battery_v)
    ? data.battery_v
    : Number.isFinite(batteryV)
      ? batteryV
      : null
  const pct = battPercent(battery)
  const low = battery != null && lowLimit != null && battery <= lowLimit

  const barColor = low ? 'bg-error' : pct > 50 ? 'bg-accent' : pct > 20 ? 'bg-warning' : 'bg-error'

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2 mb-4">
      {/* Battery */}
      <div className="bg-white border border-border rounded-lg p-3 shadow-sm col-span-2 flex flex-col justify-center min-h-20">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Battery</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${low ? 'bg-error text-white animate-pulse' : 'bg-accent-light text-accent-hover'}`}>
            {low ? `LOW < ${lowLimit ?? '--'}V` : 'OK'}
          </span>
        </div>
        <div className="flex items-baseline gap-1 mt-0.5">
          <span className={`text-xl font-bold font-mono ${low ? 'text-error' : 'text-text'}`}>{battery != null ? battery.toFixed(2) : '--'}</span>
          <span className="text-xs font-semibold text-text-muted">V</span>
          {battery != null && <span className="ml-auto text-xs font-semibold text-text-muted font-mono">{Math.round(pct)}%</span>}
        </div>
        <div className="mt-1.5 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Runs */}
      <div className="bg-white border border-border rounded-lg p-3 text-center shadow-sm h-20 flex flex-col justify-center">
        <div className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Total Runs</div>
        <div className="text-lg font-semibold text-accent-hover font-mono mt-0.5">{data ? (data.total_runs ?? 0) : '--'}</div>
      </div>

      {/* Distance */}
      <div className="bg-white border border-border rounded-lg p-3 text-center shadow-sm h-20 flex flex-col justify-center">
        <div className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Distance Cleaned</div>
        <div className="text-lg font-semibold text-wifi font-mono mt-0.5">
          {data?.total_distance_m != null ? `${Number(data.total_distance_m).toFixed(1)} m` : '--'}
        </div>
      </div>

      {/* Last run */}
      <div className="bg-white border border-border rounded-lg p-3 text-center shadow-sm h-20 flex flex-col justify-center">
        <div className="text-[11px] font-bold uppercase tracking-wide text-text-muted">Last Run</div>
        <div className="text-sm font-semibold text-text font-mono mt-0.5">{fmtTs(data?.last_run_ts)}</div>
      </div>
    </div>
  )
}
