import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Radio, Clock, Filter, Zap, RefreshCw } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  useMatches,
  useLiveMatches,
  useTodaysMatches,
  useUpcomingMatches,
  useCompetitions,
} from '@hooks/useFootballData';
import { matchesService } from '@services/competitions.service';
import { MatchCard } from '@components/football/MatchCard';
import { LivePulse } from '@components/football/LivePulse';
import { Button } from '@components/ui/Button';
import { EmptyState } from '@components/ui/EmptyState';
import { ROUTES } from '@utils/constants';
import type { Match } from '@/types';

type MatchTab = 'live' | 'today' | 'upcoming' | 'all';

export default function MatchesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<MatchTab>('today');
  const [selectedCompetition, setSelectedCompetition] = useState<number | undefined>();
  const queryClient = useQueryClient();

  const { data: liveMatches, isLoading: liveLoading } = useLiveMatches();
  const { data: todayMatches, isLoading: todayLoading } = useTodaysMatches();
  const { data: upcomingMatches, isLoading: upcomingLoading } = useUpcomingMatches(7);
  const { data: allMatchesData, isLoading: allLoading } = useMatches(
    activeTab === 'all'
      ? { competitionId: selectedCompetition, limit: 20 }
      : undefined
  );
  const { data: competitions } = useCompetitions();

  const syncMutation = useMutation({
    mutationFn: () => matchesService.syncToday(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });

  const handleGenerate = (match: Match) => {
    navigate(`${ROUTES.STUDIOS.CONTENT}?matchId=${match.id}`);
  };

  const tabs: { id: MatchTab; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'live',
      label: 'Live',
      icon: <Radio className="w-3.5 h-3.5" />,
      count: liveMatches?.length,
    },
    {
      id: 'today',
      label: "Today",
      icon: <Calendar className="w-3.5 h-3.5" />,
      count: todayMatches?.length,
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    {
      id: 'all',
      label: 'All Matches',
      icon: <Filter className="w-3.5 h-3.5" />,
    },
  ];

  const currentMatches: Match[] =
    activeTab === 'live'
      ? liveMatches ?? []
      : activeTab === 'today'
      ? todayMatches ?? []
      : activeTab === 'upcoming'
      ? upcomingMatches ?? []
      : (allMatchesData as { data: Match[] } | undefined)?.data ?? [];

  const isLoading =
    activeTab === 'live' ? liveLoading
    : activeTab === 'today' ? todayLoading
    : activeTab === 'upcoming' ? upcomingLoading
    : allLoading;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="label-mono mb-1">Match Center</p>
          <h1 className="font-heading font-bold text-white text-2xl">
            Football Matches
          </h1>
          <p className="text-white/40 text-sm mt-1">
            Browse fixtures, view live scores and generate content for any match.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${syncMutation.isPending ? 'animate-spin' : ''}`} />}
          loading={syncMutation.isPending}
          onClick={() => syncMutation.mutate()}
        >
          Sync Today
        </Button>
      </div>

      {/* Live indicator */}
      {(liveMatches?.length ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20"
        >
          <LivePulse />
          <p className="font-body text-sm text-white/70">
            <span className="font-semibold text-white">{liveMatches?.length}</span>{' '}
            match{(liveMatches?.length ?? 0) > 1 ? 'es' : ''} live right now
          </p>
          <Button
            variant="ghost"
            size="xs"
            className="ml-auto text-emerald-400"
            onClick={() => setActiveTab('live')}
          >
            View Live →
          </Button>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-raised border border-white/8 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body transition-all ${
              activeTab === tab.id
                ? 'bg-brand-accent text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={`font-mono text-xs px-1.5 rounded-full ${
                  tab.id === 'live'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-white/10 text-white/60'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Competition filter (for 'all' tab) */}
      {activeTab === 'all' && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs text-white/40">Filter:</span>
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
          {competitions?.slice(0, 8).map((comp) => (
            <button
              key={comp.id}
              onClick={() => setSelectedCompetition(comp.id)}
              className={`flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-full border transition-all ${
                selectedCompetition === comp.id
                  ? 'bg-brand-accent/15 border-brand-accent/30 text-brand-accent'
                  : 'bg-white/5 border-white/8 text-white/40 hover:text-white/60'
              }`}
            >
              <span>{comp.flag}</span>
              {comp.name}
            </button>
          ))}
        </div>
      )}

      {/* Match list */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
          ))
        ) : currentMatches.length > 0 ? (
          currentMatches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              showCompetition
              onGenerate={handleGenerate}
            />
          ))
        ) : (
          <EmptyState
            icon={<Calendar className="w-6 h-6" />}
            title={
              activeTab === 'live'
                ? 'No live matches right now'
                : activeTab === 'today'
                ? 'No matches today'
                : 'No matches found'
            }
            description="Sync fixtures from the API to populate this view."
            action={{
              label: 'Sync Today\'s Fixtures',
              onClick: () => syncMutation.mutate(),
            }}
          />
        )}
      </div>
    </div>
  );
}