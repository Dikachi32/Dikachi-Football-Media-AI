import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Calendar, BarChart3, Users, ArrowRight, Zap } from 'lucide-react';
import { useCompetitions, useMatches, useTeams } from '@hooks/useFootballData';
import { MatchCard } from '@components/football/MatchCard';
import { TeamCard } from '@components/football/TeamCard';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { EmptyState } from '@components/ui/EmptyState';
import { ROUTES } from '@utils/constants';
import type { Match, Team } from '@/types';

const COMPETITION_TABS = [
  { id: 'fixtures', label: 'Fixtures', icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: 'teams', label: 'Teams', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'standings', label: 'Standings', icon: <BarChart3 className="w-3.5 h-3.5" /> },
];

export default function CompetitionsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('id')
    ? parseInt(searchParams.get('id')!)
    : null;
  const [activeTab, setActiveTab] = useState('fixtures');

  const { data: competitions, isLoading: compsLoading } = useCompetitions();

  const { data: matchesData, isLoading: matchesLoading } = useMatches(
    selectedId ? { competitionId: selectedId, limit: 12 } : undefined
  );

  const { data: teamsData, isLoading: teamsLoading } = useTeams(
    selectedId ? { competitionId: selectedId } : undefined
  );

  const selectedCompetition = competitions?.find((c) => c.id === selectedId);
  const matches = (matchesData as { data: Match[] } | undefined)?.data ?? [];
  const teams = (teamsData as { data: Team[] } | undefined)?.data ?? [];

  const selectCompetition = (id: number) => {
    setSearchParams({ id: String(id) });
    setActiveTab('fixtures');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      {/* Header */}
      <div>
        <p className="label-mono mb-1">Competitions</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          All Leagues & Tournaments
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Select a competition to browse fixtures, teams and generate content.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* ── Left: Competition List ────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-1">
            <p className="label-mono px-3 mb-3">Select Competition</p>
            {compsLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-12 rounded-xl bg-surface-raised border border-white/5 animate-pulse mb-1" />
                ))
              : competitions?.map((comp) => (
                  <motion.button
                    key={comp.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => selectCompetition(comp.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 ${
                      selectedId === comp.id
                        ? 'bg-brand-accent/15 border border-brand-accent/25 text-white'
                        : 'text-white/50 hover:text-white/80 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span className="text-xl shrink-0">{comp.flag ?? '🏆'}</span>
                    <div className="min-w-0">
                      <p className="font-body text-sm font-medium truncate">
                        {comp.name}
                      </p>
                      <p className="font-mono text-xs text-white/30">{comp.country}</p>
                    </div>
                    {selectedId === comp.id && (
                      <ArrowRight className="w-3.5 h-3.5 text-brand-accent ml-auto shrink-0" />
                    )}
                  </motion.button>
                ))}
          </div>
        </div>

        {/* ── Right: Competition Content ────────────────────────────────── */}
        <div className="lg:col-span-3">
          {!selectedId ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="text-5xl mb-4">🏆</span>
              <p className="font-heading font-semibold text-white/60 text-lg mb-2">
                Select a competition
              </p>
              <p className="text-white/30 text-sm">
                Choose a league or tournament from the left to browse fixtures,
                teams and generate content.
              </p>
            </div>
          ) : (
            <div className="space-y-6">

              {/* Competition Header */}
              <div className="flex items-center justify-between p-5 rounded-card bg-surface-raised border border-white/8">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{selectedCompetition?.flag ?? '🏆'}</span>
                  <div>
                    <h2 className="font-heading font-bold text-white text-xl">
                      {selectedCompetition?.name}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="default">{selectedCompetition?.country}</Badge>
                      {selectedCompetition?.season && (
                        <Badge variant="accent">
                          Season {selectedCompetition.season}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Zap className="w-3.5 h-3.5" />}
                  onClick={() =>
                    navigate(
                      `${ROUTES.STUDIOS.CONTENT}?competitionId=${selectedId}`
                    )
                  }
                >
                  Generate Content
                </Button>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-raised border border-white/8 w-fit">
                {COMPETITION_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body transition-all ${
                      activeTab === tab.id
                        ? 'bg-brand-accent text-white shadow-glow-sm'
                        : 'text-white/50 hover:text-white/80'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'fixtures' && (
                <div className="space-y-3">
                  {matchesLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-28 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
                      ))
                    : matches.length > 0
                    ? matches.map((match) => (
                        <MatchCard
                          key={match.id}
                          match={match}
                          showCompetition={false}
                          onGenerate={(m) =>
                            navigate(`${ROUTES.STUDIOS.CONTENT}?matchId=${m.id}`)
                          }
                        />
                      ))
                    : (
                      <EmptyState
                        icon={<Calendar className="w-6 h-6" />}
                        title="No fixtures found"
                        description="Sync fixtures from API-Football to see matches here."
                        action={{
                          label: 'Browse All Matches',
                          onClick: () => navigate(ROUTES.MATCHES),
                        }}
                      />
                    )}
                </div>
              )}

              {activeTab === 'teams' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {teamsLoading
                    ? Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-48 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
                      ))
                    : teams.length > 0
                    ? teams.map((team) => (
                        <TeamCard
                          key={team.id}
                          team={team}
                          onGenerate={(t) =>
                            navigate(`${ROUTES.STUDIOS.CONTENT}?teamId=${t.id}`)
                          }
                        />
                      ))
                    : (
                      <div className="col-span-full">
                        <EmptyState
                          icon={<Users className="w-6 h-6" />}
                          title="No teams found"
                          description="Teams will appear here once fixtures are synced."
                        />
                      </div>
                    )}
                </div>
              )}

              {activeTab === 'standings' && (
                <Card>
                  <CardHeader
                    title="League Standings"
                    description="Live standings will appear here after sync"
                    icon={<BarChart3 className="w-4 h-4" />}
                  />
                  <EmptyState
                    icon={<BarChart3 className="w-6 h-6" />}
                    title="Standings available after sync"
                    description="Sync competition data to view live league standings."
                    action={{
                      label: 'Sync Now',
                      onClick: () => {},
                    }}
                  />
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}