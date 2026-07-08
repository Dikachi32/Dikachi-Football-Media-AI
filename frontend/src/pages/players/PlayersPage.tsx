import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, Filter } from 'lucide-react';
import { usePlayers } from '@hooks/useFootballData';
import { PlayerCard } from '@components/football/PlayerCard';
import { Input } from '@components/ui/Input';
import { EmptyState } from '@components/ui/EmptyState';
import { ROUTES } from '@utils/constants';
import type { Player } from '@/types';

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Attacker'];

export default function PlayersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<string | undefined>();

  const { data: playersData, isLoading } = usePlayers({
    search: search || undefined,
    position,
  });

  const players = (playersData as { data: Player[] } | undefined)?.data ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div>
        <p className="label-mono mb-1">Players</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          All Football Players
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Search players, view stats and generate player spotlight content.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search players..."
            leftIcon={<Search className="w-4 h-4" />}
            fullWidth
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-white/30" />
          <button
            onClick={() => setPosition(undefined)}
            className={`font-mono text-xs px-2.5 py-1 rounded-full border transition-all ${
              !position
                ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
            }`}
          >
            All
          </button>
          {POSITIONS.map((pos) => (
            <button
              key={pos}
              onClick={() => setPosition(pos)}
              className={`font-mono text-xs px-2.5 py-1 rounded-full border transition-all ${
                position === pos
                  ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                  : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-64 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : players.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onGenerate={(p) => navigate(`${ROUTES.STUDIOS.CONTENT}?playerId=${p.id}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<User className="w-6 h-6" />}
          title="No players found"
          description={
            search
              ? `No players match "${search}".`
              : 'Players will appear here once team squads are synced.'
          }
        />
      )}
    </div>
  );
}