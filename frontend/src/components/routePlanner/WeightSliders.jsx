const SLIDERS = [
  { key: 'time', label: 'Time', max: 2, step: 0.05, hint: 'per minute' },
  { key: 'price', label: 'Price', max: 2, step: 0.05, hint: 'per EGP' },
  { key: 'delay', label: 'Delay', max: 5, step: 0.1, hint: 'per expected minute' },
  { key: 'transfers', label: 'Transfers', max: 60, step: 1, hint: 'per transfer' },
];

export function WeightSliders({ weights, onChange, active }) {
  const allZero = SLIDERS.every(({ key }) => weights[key] === 0);

  return (
    <section className="glass p-4 space-y-3" aria-labelledby="rp-weights">
      <h2 id="rp-weights" className="text-sm font-bold text-white">Custom weights</h2>
      <p className="text-xs text-slate-500">
        {active
          ? 'The Custom result uses these weights. Pick a preset card to leave it.'
          : 'Move a slider to get a Custom result next to the three presets.'}
      </p>
      {SLIDERS.map(({ key, label, max, step, hint }) => (
        <label key={key} className="block text-xs text-slate-400">
          <span className="flex justify-between">
            <span>
              {label} <span className="text-slate-600">({hint})</span>
            </span>
            <span className="tabular-nums text-white">{weights[key]}</span>
          </span>
          <input
            type="range"
            min="0"
            max={max}
            step={step}
            value={weights[key]}
            onChange={(e) => onChange({ ...weights, [key]: Number(e.target.value) })}
            className="w-full accent-[#a855f7]"
            aria-label={`${label} weight`}
          />
        </label>
      ))}
      {allZero && <p role="alert" className="text-xs text-red-400">At least one weight must be above 0.</p>}
    </section>
  );
}
