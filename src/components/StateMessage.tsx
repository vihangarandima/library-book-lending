import { Button } from './Button';

interface StateMessageProps {
  title: string;
  message: string;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

export function StateMessage({
  title,
  message,
  tone = 'neutral',
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <div
      className={`state-box ${tone === 'error' ? 'state-box-error' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <h2>{title}</h2>
      <p>{message}</p>
      {actionLabel && onAction && (
        <Button variant={tone === 'error' ? 'primary' : 'secondary'} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
