import { cn } from '@utils/cn';

interface FormGuideProps {
  form: string; // e.g. "W W D L W"
  label?: string;
}

export function FormGuide({ form, label = 'Form' }: FormGuideProps) {
  const results = form.trim().split(/\s+/);

  return (
    <div className="flex items-center gap-2">
      {label && (
        <span className="font-mono text-xs text-white/30 shrink-0">{label}</span>
      )}
      <div className="flex items-center gap-1">
        {results.map((r, i) => (
          <span
            key={i}
            title={r === 'W' ? 'Win' : r === 'D' ? 'Draw' : 'Loss'}
            className={cn(
              'w-6 h-6 rounded text-xs font-mono font-bold',
              'flex items-center justify-center shrink-0',
              r === 'W' && 'bg-emerald-500/20 text-emerald-400',
              r === 'D' && 'bg-amber-500/20 text-amber-400',
              r === 'L' && 'bg-red-500/20 text-red-400'
            )}
          >
            {r}
          </span>
        ))}
      </div>
    </div>
  );
}