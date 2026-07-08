import { cn } from '@utils/cn';

interface SkeletonProps {
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full' | 'card';
}

export function Skeleton({ className, rounded = 'md' }: SkeletonProps) {
  const radiusMap = {
    sm:   'rounded',
    md:   'rounded-lg',
    lg:   'rounded-xl',
    full: 'rounded-full',
    card: 'rounded-card',
  };

  return (
    <div
      className={cn(
        'animate-pulse bg-white/5 border border-white/4',
        radiusMap[rounded],
        className
      )}
    />
  );
}

// ── Preset skeletons ──────────────────────────────────────────────────────────

export function MatchCardSkeleton() {
  return (
    <div className="bg-surface-raised rounded-card border border-white/8 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-5 w-16" rounded="full" />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2">
          <Skeleton className="w-7 h-7" rounded="lg" />
          <Skeleton className="h-4 flex-1 max-w-[120px]" />
        </div>
        <Skeleton className="w-12 h-6" />
        <div className="flex-1 flex items-center justify-end gap-2">
          <Skeleton className="h-4 flex-1 max-w-[120px]" />
          <Skeleton className="w-7 h-7" rounded="lg" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-1 border-t border-white/5">
        <Skeleton className="h-3 w-24" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-14" rounded="lg" />
          <Skeleton className="h-7 w-20" rounded="lg" />
        </div>
      </div>
    </div>
  );
}

export function TeamCardSkeleton() {
  return (
    <div className="bg-surface-raised rounded-card border border-white/8 overflow-hidden">
      <div className="h-1 bg-white/5" />
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-12 h-12" rounded="lg" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-8 w-full" rounded="lg" />
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="w-6 h-6" rounded="sm" />
          ))}
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1" rounded="button" />
          <Skeleton className="h-8 w-24" rounded="button" />
        </div>
      </div>
    </div>
  );
}

export function PlayerCardSkeleton() {
  return (
    <div className="bg-surface-raised rounded-card border border-white/8 overflow-hidden">
      <Skeleton className="h-20 w-full" rounded="sm" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-28" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20" rounded="full" />
          <Skeleton className="h-5 w-16" rounded="full" />
        </div>
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10" rounded="lg" />
          ))}
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1" rounded="button" />
          <Skeleton className="h-8 w-20" rounded="button" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-surface-raised rounded-card border border-white/8 p-5 space-y-3">
      <Skeleton className="w-9 h-9" rounded="lg" />
      <Skeleton className="h-7 w-20" />
      <Skeleton className="h-3 w-28" />
    </div>
  );
}

export function AssetRowSkeleton() {
  return (
    <div className="bg-surface-raised rounded-card border border-white/8 p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="w-12 h-12 shrink-0" rounded="lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20" rounded="full" />
            <Skeleton className="h-5 w-16" rounded="full" />
          </div>
          <Skeleton className="h-3 w-full max-w-sm" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-7 w-20" rounded="lg" />
            <Skeleton className="h-7 w-16" rounded="lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-5 w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Welcome banner */}
      <Skeleton className="h-48 w-full" rounded="card" />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Quick actions */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-36" rounded="card" />
          ))}
        </div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-64" rounded="card" />
        <Skeleton className="h-64" rounded="card" />
      </div>
    </div>
  );
}