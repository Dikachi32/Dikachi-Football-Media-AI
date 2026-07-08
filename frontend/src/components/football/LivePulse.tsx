export function LivePulse({ elapsed }: { elapsed?: number }) {
  return (
    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25">
      <span
        className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
        style={{ animation: 'blink 1.5s ease-in-out infinite' }}
      />
      <span className="font-mono text-xs text-emerald-400 font-semibold">
        LIVE {elapsed ? `${elapsed}'` : ''}
      </span>
    </div>
  );
}