import { egyptStationsLayout, LAYOUT_VIEWBOX } from '../../data/egyptStationsLayout';
import { animationConfig } from '../../config/animationConfig';

const { colors } = animationConfig;

/** SVG frame and station dots shared by the replay canvas and the delay heatmap. */
export function NetworkMap({ label, nodeStyle, children, overlay }) {
  return (
    <svg
      viewBox={`0 0 ${LAYOUT_VIEWBOX.width} ${LAYOUT_VIEWBOX.height}`}
      className="w-full h-auto max-h-[75vh]"
      role="img"
      aria-label={label}
    >
      {children}
      {Object.entries(egyptStationsLayout).map(([city, pos]) => {
        const style = nodeStyle?.(city) ?? {};
        const left = pos.labelSide === 'left';
        return (
          <g key={city}>
            <circle
              cx={pos.x}
              cy={pos.y}
              r={style.radius ?? 8}
              fill={style.fill ?? colors.idleNode}
              stroke={style.stroke ?? colors.nodeStroke}
              strokeWidth={style.strokeWidth ?? 2}
            />
            <text
              x={pos.x + (left ? -15 : 15)}
              y={pos.y + 5}
              textAnchor={left ? 'end' : 'start'}
              fill={colors.label}
              fontSize="17"
              fontWeight="600"
              paintOrder="stroke"
              stroke="#070b14"
              strokeWidth="4"
            >
              {city}
            </text>
          </g>
        );
      })}
      {overlay}
    </svg>
  );
}
