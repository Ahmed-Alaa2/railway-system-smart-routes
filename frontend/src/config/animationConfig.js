// Every duration, speed, colour and easing used by the Route Planner lives here.
export const animationConfig = {
  replay: {
    stepMs: 200, // one trace step at 1x
    speeds: [0.5, 1, 2, 4],
    defaultSpeed: 1,
  },
  replan: {
    breakMs: 900, // how long the broken route is shown before the alternative appears
    shakeSeconds: 0.5,
  },
  debounceMs: 350, // weight and hour sliders
  transition: {
    edgeSeconds: 0.35,
    nodeSeconds: 0.25,
    drawSeconds: 0.7,
    pulseSeconds: 1.2,
    ease: 'easeInOut',
  },
  colors: {
    cyan: '#00e5ff',
    gold: '#f59e0b',
    purple: '#a855f7',
    green: '#4ade80',
    red: '#ef4444',
    idleEdge: 'rgba(148,163,184,0.22)',
    idleNode: '#0a1223',
    nodeStroke: '#475569',
    label: '#cbd5e1',
  },
  stroke: {
    idle: 1.5,
    relaxed: 2.5,
    path: 5,
    broken: 5,
    highlight: 6,
  },
};

export const severityColors = {
  low: animationConfig.colors.green,
  medium: animationConfig.colors.gold,
  high: animationConfig.colors.red,
};
