import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Trophy, Calendar, Users, User, ChevronDown } from 'lucide-react';
import { useCompetitions, useMatches, useTeams, usePlayers } from '@hooks/useFootballData';
import { cn } from '@utils/cn';
import type { Match, Team, Player, Competition } from '@/types';

interface ContextSelectorProps {
  onMatchSelect?: (match: Match | null) => void;
  onTeamSelect?: (team: Team | null) => void;
  onPlayerSelect?: (player: Player | null) => void;
  selectedMatchId?: number;
  selectedTeamId?: number;
  selectedPlayerId?: number;
}

export function ContextSelector({
  onMatchSelect,
  onTeamSelect,
  onPlayerSelect,
  selectedMatchId,
  selectedTeamId,
  selectedPlayerId,
}: ContextSelectorProps) {
  const [searchParams] = useSearchParams();
  const [competitionId, setCompetitionId] = useState<number | undefined>(
    searchParams.get('competitionId')
      ? parseInt(searchParams.get('competitionId')!)
      : undefined
  );

  const { data: competitions } = useCompetitions();
  const { data: matchesData } = useMatches(
    competitionId ? { competitionId, limit: 20 } : { limit: 10 }
  );
  const { data: teamsData } = useTeams(
    competitionId ? { competitionId } : undefined
  );
  const { data: playersData } = usePlayers({ limit: 20 });

  const matches = (matchesData as { data: Match[] } | undefined)?.data ?? [];
  const teams   = (teamsData   as { data: Team[]  } | undefined)?.data ?? [];
  const players = (playersData as { data: Player[] }| undefined)?.data ?? [];

  return (
    <div className="space-y-4">
      <p className="label-mono">Select Context</p>

      {/* Competition filter */}
      <div>
        <label className="font-body text-sm text-white/60 mb-1.5 block">
          Competition
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => setCompetitionId(undefined)}
            className={cn(
              'px-3 py-2 rounded-xl text-xs font-mono border transition-all',
              !competitionId
                ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
            )}
          >
            All
          </button>
          {competitions?.slice(0, 7).map((comp) => (
            <button
              key={comp.id}
              onClick={() => setCompetitionId(comp.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono border transition-all truncate',
                competitionId === comp.id
                  ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                  : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
              )}
            >
              <span className="shrink-0">{comp.flag}</span>
              <span className="truncate">{comp.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Match selector */}
        {onMatchSelect && (
          <DropdownSelect
            label="Match"
            icon={<Calendar className="w-3.5 h-3.5" />}
            placeholder="Select a match..."
            options={matches.map((m) => ({
              value: m.id,
              label: `${m.homeTeam?.name} vs ${m.awayTeam?.name}`,
              sub: m.competition?.name,
            }))}
            selectedValue={selectedMatchId}
            onSelect={(val) =>
              onMatchSelect(val ? matches.find((m) => m.id === val) ?? null : null)
            }
          />
        )}

        {/* Team selector */}
        {onTeamSelect && (
          <DropdownSelect
            label="Team"
            icon={<Users className="w-3.5 h-3.5" />}
            placeholder="Select a team..."
            options={teams.map((t) => ({
              value: t.id,
              label: t.name,
              sub: t.competition?.name,
            }))}
            selectedValue={selectedTeamId}
            onSelect={(val) =>
              onTeamSelect(val ? teams.find((t) => t.id === val) ?? null : null)
            }
          />
        )}

        {/* Player selector */}
        {onPlayerSelect && (
          <DropdownSelect
            label="Player"
            icon={<User className="w-3.5 h-3.5" />}
            placeholder="Select a player..."
            options={players.map((p) => ({
              value: p.id,
              label: p.name,
              sub: p.team?.name,
            }))}
            selectedValue={selectedPlayerId}
            onSelect={(val) =>
              onPlayerSelect(val ? players.find((p) => p.id === val) ?? null : null)
            }
          />
        )}
      </div>
    </div>
  );
}

// ── Internal dropdown ──────────────────────────────────────────────────────────

interface DropdownOption { value: number; label: string; sub?: string }

function DropdownSelect({
  label, icon, placeholder, options, selectedValue, onSelect,
}: {
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  options: DropdownOption[];
  selectedValue?: number;
  onSelect: (val: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === selectedValue);

  return (
    <div className="relative">
      <label className="font-body text-sm text-white/60 mb-1.5 block flex items-center gap-1.5">
        {icon} {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center justify-between gap-2 h-10 px-3 rounded-input',
          'bg-surface-raised border border-white/8 text-sm font-body transition-all',
          open ? 'border-brand-accent/40' : 'hover:border-white/15',
          selected ? 'text-white' : 'text-white/30'
        )}
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown className={cn('w-4 h-4 text-white/30 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 bg-surface-raised border border-white/8 rounded-xl shadow-card z-50 max-h-52 overflow-y-auto">
            <button
              className="w-full px-3 py-2.5 text-left text-sm font-body text-white/30 hover:bg-white/5 transition-colors border-b border-white/5"
              onClick={() => { onSelect(null); setOpen(false); }}
            >
              {placeholder}
            </button>
            {options.length === 0 && (
              <p className="px-3 py-2.5 text-sm text-white/20 font-body">No options found</p>
            )}
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { onSelect(opt.value); setOpen(false); }}
                className={cn(
                  'w-full px-3 py-2.5 text-left hover:bg-white/5 transition-colors',
                  selectedValue === opt.value && 'bg-brand-accent/10'
                )}
              >
                <p className="font-body text-sm text-white truncate">{opt.label}</p>
                {opt.sub && <p className="font-mono text-xs text-white/30 truncate">{opt.sub}</p>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}