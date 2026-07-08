import { Zap, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@store/auth.store';
import { cn } from '@utils/cn';

interface CreditCostProps {
  cost: number;
  label?: string;
}

export function CreditCost({ cost, label }: CreditCostProps) {
  const { user } = useAuthStore();
  const insufficient = (user?.credits ?? 0) < cost;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-sm',
        insufficient
          ? 'bg-red-500/10 border-red-500/20 text-red-400'
          : 'bg-white/5 border-white/8 text-white/60'
      )}
    >
      {insufficient
        ? <AlertCircle className="w-4 h-4 shrink-0" />
        : <Zap className="w-4 h-4 shrink-0 text-brand-accent" />
      }
      <span className="font-mono">
        {cost} credit{cost !== 1 ? 's' : ''}
        {label && <span className="text-white/40 ml-1">· {label}</span>}
      </span>
      {insufficient && (
        <span className="font-mono text-xs text-red-400/70">
          (need {cost - (user?.credits ?? 0)} more)
        </span>
      )}
    </div>
  );
}