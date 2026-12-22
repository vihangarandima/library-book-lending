interface StatusBadgeProps {
  label: string;
  tone: 'available' | 'borrowed' | 'category';
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <span className={`badge badge-${tone}`}>{label}</span>;
}
