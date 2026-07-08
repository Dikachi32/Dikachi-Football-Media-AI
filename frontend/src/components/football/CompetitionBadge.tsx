import { Link } from 'react-router-dom';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';
import type { Competition } from '@/types';

interface CompetitionBadgeProps {
  competition: Competition;
  size?: 'sm' | 'md' | 'lg';
  asLink?: boolean;
  className?: string;
}

export function CompetitionBadge({
  competition,
  size = 'md',
  asLink = false,
  className,
}: CompetitionBadgeProps) {
  const sizes = {
    sm: { flag: 'text-sm', name: 'text-xs', wrap: 'gap-1.5 px-2 py-1' },
    md: { flag: 'text-base', name: 'text-sm', wrap: 'gap-2 px-3 py-1.5' },
    lg: { flag: 'text-xl', name: 'text-base', wrap: 'gap-2.5 px-4 py-2' },
  };

  const s = sizes[size];

  const inner = (
    <div
      className={cn(
        'inline-flex items-center rounded-full bg-white/5 border border-white/8',
        s.wrap,
        asLink && 'hover:bg-white/8 hover:border-white/15 transition-colors cursor-pointer',
        className
      )}
    >
      <span className={s.flag}>{competition.flag ?? '🏆'}</span>
      <span className={cn('font-body font-medium text-white/70', s.name)}>
        {competition.name}
      </span>
    </div>
  );

  if (asLink) {
    return (
      <Link to={`${ROUTES.COMPETITIONS}?id=${competition.id}`}>{inner}</Link>
    );
  }

  return inner;
}