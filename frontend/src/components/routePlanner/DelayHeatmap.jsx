import { animationConfig, severityColors } from '../../config/animationConfig';
import { formatDate } from '../../utils/formatDate';
import { edgeGeometry } from './graphUtils';
import { NetworkMap } from './NetworkMap';
import { DelaySourceBadge } from './DelaySourceBadge';

// The API numbers weekdays 0=Monday
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function DelayHeatmap({ hour, onHourChange, date, data, loading, error }) {
  const routes = data?.routes ?? [];
  const sorted = [...routes].sort((a, b) => b.expected_delay_minutes - a.expected_delay_minutes);

  return (
    <section className="glass p-4 space-y-3" aria-labelledby="rp-heatmap">
      <div className="flex items-center justify-between gap-2">
        <h2 id="rp-heatmap" className="text-sm font-bold text-white">Delay heatmap</h2>
        {data && <DelaySourceBadge source={data.delaySource} />}
      </div>

      <label className="block text-xs text-slate-400">
        Departure hour: <span className="text-white tabular-nums">{String(hour).padStart(2, '0')}:00</span>
        <input
          type="range"
          min="0"
          max="23"
          value={hour}
          onChange={(e) => onHourChange(Number(e.target.value))}
          className="w-full accent-[#00e5ff]"
        />
      </label>

      {data && (
        <p className="text-xs text-slate-500">
          {date ? `Date used: ${formatDate(date)}. ` : 'No date selected, so today is used. '}
          Month: {MONTHS[data.month - 1]}, weekday: {WEEKDAYS[data.weekday]}.
          {data.delaySource === 'historical_average' &&
            ' Historical averages only separate rush hours from other hours.'}
        </p>
      )}

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {!data && loading && <div className="skeleton h-64 w-full" aria-label="Loading heatmap" />}
      {data && routes.length === 0 && <p className="text-sm text-slate-400">No routes to show.</p>}

      {routes.length > 0 && (
        <>
          <div className="max-w-sm mx-auto" aria-busy={loading}>
            <NetworkMap label="Expected delay per route; the same figures are listed below">
              {routes.map((r) => {
                const geometry = edgeGeometry(r.origin_city, r.destination_city);
                if (!geometry) return null;
                return (
                  <path
                    key={r.route_id}
                    d={geometry.d}
                    fill="none"
                    stroke={severityColors[r.severity]}
                    strokeWidth={animationConfig.stroke.relaxed + 1}
                    opacity="0.85"
                  >
                    <title>{`${r.route_name}: ${r.expected_delay_minutes} min (${r.severity})`}</title>
                  </path>
                );
              })}
            </NetworkMap>
          </div>
          <ul className="flex flex-wrap gap-3 text-xs text-slate-400" aria-label="Legend">
            {[['low', 'under 18 min'], ['medium', '18 to under 30 min'], ['high', '30 min or more']].map(
              ([severity, range]) => (
                <li key={severity} className="flex items-center gap-1.5">
                  <span className="w-3 h-1 rounded" style={{ background: severityColors[severity] }} />
                  {severity} ({range})
                </li>
              )
            )}
          </ul>
          <details className="text-xs text-slate-400">
            <summary className="cursor-pointer text-[#00e5ff]">All {routes.length} routes as a table</summary>
            <table className="mt-2 w-full">
              <thead className="text-left text-slate-500">
                <tr><th>Route</th><th>Delay (min)</th><th>Severity</th></tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.route_id}>
                    <td>{r.route_name}</td>
                    <td className="tabular-nums">{r.expected_delay_minutes}</td>
                    <td style={{ color: severityColors[r.severity] }}>{r.severity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
