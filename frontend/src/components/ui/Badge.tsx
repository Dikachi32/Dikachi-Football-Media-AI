import { cn } from '@utils/cn';

type BadgeVariant = 'default' | 'active' | 'warning' | 'error' | 'accent' | 'pro';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-white/5 border-white/8 text-white/60',
  active: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  warning: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  error: 'bg-red-500/10 border-red-500/30 text-red-400',
  accent: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  pro: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-white/40',
  active: 'bg-emerald-400',
  warning: 'bg-amber-400',
  error: 'bg-red-400',
  accent: 'bg-blue-400',
  pro: 'bg-purple-400',
};

export function Badge({
  children,
  variant = 'default',
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full',
        'font-mono text-xs border',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full shrink-0',
            dotColors[variant],
            variant === 'active' && 'animate-blink'
          )}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;