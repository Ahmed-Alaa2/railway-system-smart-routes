import { useState } from 'react';
import { formatTime } from '../../utils/formatDate';

export function ReplanPanel({ route, replan, alternative, showAlternative, loading, onExclude, onRestore }) {
  const [journeyId, setJourneyId] = useState(null);
  const segments = route?.segments ?? [];
  const picked = segments.find((s) => s.journey_id === journeyId) ?? segments[0];

  return (
    <section className="glass p-4 space-y-3" aria-labelledby="rp-replan">
      <h2 id="rp-replan" className="text-sm font-bold text-white">Live replan</h2>
      <p className="text-xs text-slate-500">A simulation: nothing is cancelled in the database.</p>

      {picked && (
        <>
          <label className="block text-xs text-slate-400">
            Disrupted leg
            <select
              className="input-glass mt-1 !text-xs"
              value={picked.journey_id}
              onChange={(e) => setJourneyId(Number(e.target.value))}
            >
              {segments.map((s) => (
                <option key={s.journey_id} value={s.journey_id} className="bg-slate-900">
                  {s.from_city} → {s.to_city}, {formatTime(s.departure)} ({s.train_number})
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-danger px-3 py-1.5 text-xs disabled:opacity-40"
              disabled={loading}
              onClick={() => onExclude({ journeyId: picked.journey_id }, picked)}
            >
              Cancel this trip
            </button>
            <button
              type="button"
              className="btn-danger px-3 py-1.5 text-xs disabled:opacity-40"
              disabled={loading}
              onClick={() => onExclude({ trainId: picked.train_id }, picked)}
            >
              Take train {picked.train_number} out of service
            </button>
          </div>
        </>
      )}

      {replan && (
        <div className="space-y-2 border-t border-white/10 pt-3" role="status">
          <p className="text-xs text-red-400">Removed: {replan.labels.join('; ')}</p>
          {showAlternative && !loading && alternative && (
            alternative.found ? (
              <p className="text-xs text-[#4ade80] leading-relaxed">
                Alternative: {alternative.explanation}
              </p>
            ) : (
              <p className="text-xs text-[#f59e0b]">No alternative route: {alternative.explanation}</p>
            )
          )}
          <button type="button" className="btn-navy px-3 py-1.5 text-xs" onClick={onRestore}>
            Restore original
          </button>
        </div>
      )}
    </section>
  );
}
