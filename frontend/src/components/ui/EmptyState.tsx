import { cn } from '@utils/cn';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/8 
                    flex items-center justify-center mb-4 text-white/30">
        {icon}
      </div>
      <p className="font-heading font-semibold text-white/70 text-sm mb-1">
        {title}
      </p>
      {description && (
        <p className="font-body text-xs text-white/30 max-w-xs mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button variant="secondary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}