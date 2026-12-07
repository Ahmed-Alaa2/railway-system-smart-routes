export function DelaySourceBadge({ source }) {
  const isModel = source === 'model';
  return (
    <span className={`badge ${isModel ? 'badge-purple' : 'badge-gold'}`}>
      {isModel ? 'AI Model' : 'Historical'}
    </span>
  );
}
