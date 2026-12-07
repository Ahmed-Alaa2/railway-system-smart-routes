const METRICS = [
  ['mae', 'MAE (min)'],
  ['rmse', 'RMSE (min)'],
  ['r2', 'R²'],
];

export function ModelInfoPanel({ info, loading, error }) {
  const model = info?.available ? info.modelInfo : null;

  return (
    <section className="glass p-4 space-y-3" aria-labelledby="rp-model">
      <h2 id="rp-model" className="text-sm font-bold text-white">Model info</h2>

      {loading && <div className="skeleton h-24 w-full" aria-label="Loading model info" />}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {info && !model && (
        <p className="text-sm text-slate-400">
          The AI model is offline. Delays come from historical averages, and routes still work.
        </p>
      )}

      {model && (
        <>
          <p className="text-xs text-slate-500">
            {model.model_name} {model.model_version}, tested on {model.dataset?.real_test_rows} held-out rows.
          </p>
          <table className="w-full text-xs text-slate-300">
            <thead className="text-left text-slate-500">
              <tr><th>Metric</th><th>Model</th><th>Route-average baseline</th></tr>
            </thead>
            <tbody>
              {METRICS.map(([key, label]) => (
                <tr key={key}>
                  <th scope="row" className="text-left font-medium">{label}</th>
                  <td className="text-[#4ade80] tabular-nums">{model.metrics?.random_forest?.[key]}</td>
                  <td className="tabular-nums">{model.metrics?.baseline_route_average?.[key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-1">Top features</h3>
            <ul className="space-y-1">
              {(model.feature_importances ?? []).slice(0, 5).map((f) => (
                <li key={f.feature} className="text-xs text-slate-300">
                  <span className="flex justify-between">
                    <span>{f.feature}</span>
                    <span className="tabular-nums">{Math.round(f.importance * 100)}%</span>
                  </span>
                  <span className="block h-1 rounded bg-white/10">
                    <span className="block h-1 rounded bg-[#a855f7]" style={{ width: `${f.importance * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <p className="text-xs text-[#f59e0b] border-t border-white/10 pt-2">
        All delay data is simulated. These figures show the model learned the seeded patterns, not how
        accurate it would be on real trains.
      </p>
    </section>
  );
}
