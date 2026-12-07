import { ArrowLeftRight, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

const PRESETS = ['fastest', 'cheapest', 'safest'];

export function SearchForm({ stations, value, onChange, onSubmit, priority, onPriorityChange, loading, minDate }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const sameStation = value.from !== '' && value.from === value.to;

  const stationSelect = (id, label, field) => (
    <label htmlFor={id} className="flex-1 min-w-[10rem] text-xs font-semibold text-slate-400">
      {label}
      <select
        id={id}
        className="input-glass mt-1"
        value={value[field]}
        onChange={(e) => set({ [field]: e.target.value })}
        required
      >
        <option value="" className="bg-slate-900">Select a station</option>
        {stations.map((s) => (
          <option key={s.station_id} value={String(s.station_id)} className="bg-slate-900">
            {s.city} ({s.station_name})
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <form
      className="glass p-4 sm:p-5 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sameStation) onSubmit();
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        {stationSelect('rp-from', 'From', 'from')}
        <button
          type="button"
          onClick={() => set({ from: value.to, to: value.from })}
          className="btn-navy h-[42px] w-[42px] flex items-center justify-center"
          aria-label="Swap origin and destination"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>
        {stationSelect('rp-to', 'To', 'to')}
        <label htmlFor="rp-date" className="text-xs font-semibold text-slate-400">
          Date
          <input
            id="rp-date"
            type="date"
            className="input-glass mt-1 [color-scheme:dark]"
            value={value.date}
            min={minDate}
            onChange={(e) => set({ date: e.target.value })}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Priority</legend>
          {PRESETS.map((p) => (
            <label
              key={p}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium border cursor-pointer capitalize focus-within:ring-2 focus-within:ring-[#00e5ff]',
                priority === p
                  ? 'border-[#f59e0b] text-[#f59e0b] bg-[rgba(245,158,11,0.12)]'
                  : 'border-white/10 text-slate-400 hover:text-white'
              )}
            >
              <input
                type="radio"
                name="rp-priority"
                className="sr-only"
                checked={priority === p}
                onChange={() => onPriorityChange(p)}
              />
              {p}
            </label>
          ))}
        </fieldset>
        <Button type="submit" icon={Search} loading={loading} disabled={sameStation || !value.from || !value.to}>
          Find routes
        </Button>
      </div>

      {sameStation && (
        <p role="alert" className="text-sm text-red-400">Origin and destination must be different.</p>
      )}
      {!value.date && (
        <p className="text-xs text-[#f59e0b]">
          Without a date the search covers every day, and the replay is usually truncated.
        </p>
      )}
    </form>
  );
}
