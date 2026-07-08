import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, Filter } from 'lucide-react';
import { useTeams, useCompetitions } from '@hooks/useFootballData';
import { TeamCard } from '@components/football/TeamCard';
import { Input } from '@components/ui/Input';
import { EmptyState } from '@components/ui/EmptyState';
import { ROUTES } from '@utils/constants';
import type { Team } from '@/types';

export default function TeamsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedCompetition, setSelectedCompetition] = useState<number | undefined>();

  const { data: competitions } = useCompetitions();
  const { data: teamsData, isLoading } = useTeams({
    competitionId: selectedCompetition,
    search: search || undefined,
  });

  const teams = (teamsData as { data: Team[] } | undefined)?.data ?? [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Teams</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          All Football Teams
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Browse teams, view squads and generate content instantly.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams..."
            leftIcon={<Search className="w-4 h-4" />}
            fullWidth
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-3.5 h-3.5 text-white/30" />
          <button
            onClick={() => setSelectedCompetition(undefined)}
            className={`font-mono text-xs px-2.5 py-1 rounded-full border transition-all ${
              !selectedCompetition
                ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
            }`}
          >
            All
          </button>
          {competitions?.slice(0, 6).map((comp) => (
            <button
              key={comp.id}
              onClick={() => setSelectedCompetition(comp.id)}
              className={`flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded-full border transition-all ${
                selectedCompetition === comp.id
                  ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                  : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
              }`}
            >
              <span>{comp.flag}</span> {comp.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-52 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : teams.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onGenerate={(t) => navigate(`${ROUTES.STUDIOS.CONTENT}?teamId=${t.id}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No teams found"
          description={
            search
              ? `No teams match "${search}". Try a different name.`
              : 'Teams will appear here once fixtures are synced from API-Football.'
          }
        />
      )}
    </div>
  );
}