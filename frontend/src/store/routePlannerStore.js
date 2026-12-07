import { create } from 'zustand';
import { animationConfig } from '../config/animationConfig';
import { segmentKey } from '../components/routePlanner/graphUtils';

export const PRIORITIES = ['fastest', 'cheapest', 'safest', 'custom'];

const idleReplay = { isPlaying: false, stepIndex: 0, highlightedStations: [], highlightedSegments: [] };

function highlightsFor(step) {
  if (!step) return { highlightedStations: [], highlightedSegments: [] };
  if (step.type === 'visit') return { highlightedStations: [step.city], highlightedSegments: [] };
  if (step.kind === 'transfer') return { highlightedStations: [step.fromCity], highlightedSegments: [] };
  return { highlightedStations: [], highlightedSegments: [segmentKey(step.fromCity, step.toCity)] };
}

/**
 * Replay state for the Route Planner. Buttons call these actions, and so can any
 * other controller later (arguments are validated against fixed allowlists).
 */
export const useRoutePlannerStore = create((set, get) => ({
  steps: [],
  truncated: false,
  speed: animationConfig.replay.defaultSpeed,
  selectedPriority: 'fastest',
  ...idleReplay,

  loadTrace: (trace) =>
    set({ steps: trace?.steps ?? [], truncated: Boolean(trace?.truncated), ...idleReplay }),

  play: () => {
    const { steps, stepIndex } = get();
    if (steps.length === 0) return;
    set({ isPlaying: true, ...(stepIndex >= steps.length ? { stepIndex: 0 } : {}) });
  },

  pause: () => set({ isPlaying: false }),

  step: () => {
    const { steps, stepIndex, isPlaying } = get();
    if (stepIndex >= steps.length) return set({ isPlaying: false });
    const next = stepIndex + 1;
    set({
      stepIndex: next,
      isPlaying: isPlaying && next < steps.length,
      // Nothing stays highlighted once finished, so the final path is not painted over
      ...highlightsFor(next < steps.length ? steps[stepIndex] : null),
    });
  },

  reset: () => set(idleReplay),

  setSpeed: (speed) => {
    if (animationConfig.replay.speeds.includes(speed)) set({ speed });
  },

  highlightStation: (city) => set({ highlightedStations: city ? [city] : [] }),

  highlightSegment: (fromCity, toCity) =>
    set({ highlightedSegments: fromCity && toCity ? [segmentKey(fromCity, toCity)] : [] }),

  setPriority: (priority) => {
    if (!PRIORITIES.includes(priority) || priority === get().selectedPriority) return;
    set({ selectedPriority: priority, steps: [], truncated: false, ...idleReplay });
  },
}));
