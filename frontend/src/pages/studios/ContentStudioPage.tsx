import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Zap, ChevronRight } from 'lucide-react';
import { useGenerateScript } from '@hooks/useGenerate';
import { ContextSelector } from '@components/studios/ContextSelector';
import { GeneratedAssetPreview } from '@components/studios/GeneratedAssetPreview';
import { CreditCost } from '@components/studios/CreditCost';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { cn } from '@utils/cn';
import type { Match, Team, Player } from '@/types';
import type { ScriptType } from '@services/generate.service';
import type { GeneratedAsset } from '@/types';

// ── Script type config ────────────────────────────────────────────────────────

const SCRIPT_TYPES: {
  id: ScriptType;
  label: string;
  description: string;
  platform?: string;
  color: string;
}[] = [
  { id: 'tiktok_script',     label: 'TikTok Script',       description: '60-second hook-driven script for viral football content', platform: 'TikTok',     color: 'text-pink-400' },
  { id: 'youtube_script',    label: 'YouTube Script',       description: 'Full-length script with intro, analysis and CTA',         platform: 'YouTube',    color: 'text-red-400'  },
  { id: 'facebook_post',     label: 'Facebook Post',        description: 'Engaging post with discussion-driving copy',              platform: 'Facebook',   color: 'text-blue-400' },
  { id: 'instagram_caption', label: 'Instagram Caption',    description: 'Short punchy caption with hashtags',                      platform: 'Instagram',  color: 'text-purple-400'},
  { id: 'x_post',            label: 'X Post',               description: 'Thread-ready football analysis under 280 characters',     platform: 'X',          color: 'text-sky-400'  },
  { id: 'blog_article',      label: 'Blog Article',         description: 'SEO-optimised long-form football article',                                        color: 'text-emerald-400'},
  { id: 'match_preview',     label: 'Match Preview',        description: 'Pre-match breakdown — form, stats, prediction',                                   color: 'text-amber-400'},
  { id: 'match_review',      label: 'Match Review',         description: 'Post-match report — goals, moments, ratings',                                     color: 'text-orange-400'},
  { id: 'player_spotlight',  label: 'Player Spotlight',     description: 'Deep-dive profile and analysis of a player',                                      color: 'text-cyan-400' },
  { id: 'tactical_analysis', label: 'Tactical Analysis',    description: 'Formation breakdown, pressing triggers, key battles',                             color: 'text-indigo-400'},
  { id: 'top_10_list',       label: 'Top 10 List',          description: 'Ranked football list perfect for engagement',                                     color: 'text-rose-400' },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function ContentStudioPage() {
  const [searchParams] = useSearchParams();
  const generate = useGenerateScript();

  const [selectedScript, setSelectedScript] = useState<ScriptType>('match_preview');
  const [selectedMatch, setSelectedMatch]   = useState<Match | null>(null);
  const [selectedTeam, setSelectedTeam]     = useState<Team | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [additionalContext, setAdditionalContext] = useState('');
  const [result, setResult] = useState<GeneratedAsset | null>(null);

  const selectedType = SCRIPT_TYPES.find((s) => s.id === selectedScript)!;

  const handleGenerate = () => {
    generate.mutate(
      {
        scriptType: selectedScript,
        matchId:  selectedMatch?.id,
        teamId:   selectedTeam?.id,
        playerId: selectedPlayer?.id,
        additionalContext: additionalContext || undefined,
      },
      {
        onSuccess: (res) => setResult(res.data),
      }
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      {/* Header */}
      <div>
        <p className="label-mono mb-1">Content Studio</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Football Script Generator
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Generate professional football scripts, posts and articles for every platform.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Left: Config ─────────────────────────────────────────────── */}
        <div className="xl:col-span-1 space-y-5">

          {/* Script type selector */}
          <Card padding="sm">
            <CardHeader
              title="Content Type"
              icon={<FileText className="w-4 h-4" />}
            />
            <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
              {SCRIPT_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedScript(type.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all',
                    selectedScript === type.id
                      ? 'bg-brand-accent/15 border border-brand-accent/25'
                      : 'hover:bg-white/5 border border-transparent'
                  )}
                >
                  <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', type.color.replace('text-', 'bg-'))} />
                  <div className="min-w-0">
                    <p className="font-body text-sm font-medium text-white truncate">
                      {type.label}
                    </p>
                    {type.platform && (
                      <p className="font-mono text-xs text-white/30">{type.platform}</p>
                    )}
                  </div>
                  {selectedScript === type.id && (
                    <ChevronRight className="w-3.5 h-3.5 text-brand-accent ml-auto shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </Card>

          {/* Additional context */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-2">
              Additional Context
              <span className="font-mono text-xs text-white/30 ml-2">(optional)</span>
            </p>
            <textarea
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="Add specific angles, talking points or instructions for the AI..."
              rows={4}
              maxLength={1000}
              className="w-full bg-surface-overlay border border-white/8 rounded-xl p-3 
                       font-body text-sm text-white placeholder:text-white/25 
                       focus:outline-none focus:border-brand-accent/40 resize-none"
            />
            <p className="font-mono text-xs text-white/25 text-right mt-1">
              {additionalContext.length}/1000
            </p>
          </Card>
        </div>

        {/* ── Right: Context + Generate ─────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Selected type info */}
          <motion.div
            key={selectedScript}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              'flex items-start gap-4 p-5 rounded-card border',
              'bg-gradient-to-r from-white/3 to-transparent border-white/8'
            )}
          >
            <div className={cn('text-2xl shrink-0', selectedType.color)}>
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <p className="font-heading font-semibold text-white text-base">
                {selectedType.label}
              </p>
              <p className="font-body text-sm text-white/50 mt-0.5">
                {selectedType.description}
              </p>
            </div>
          </motion.div>

          {/* Context selector */}
          <Card>
            <ContextSelector
              onMatchSelect={setSelectedMatch}
              onTeamSelect={setSelectedTeam}
              onPlayerSelect={setSelectedPlayer}
              selectedMatchId={selectedMatch?.id}
              selectedTeamId={selectedTeam?.id}
              selectedPlayerId={selectedPlayer?.id}
            />
          </Card>

          {/* Selected context summary */}
          {(selectedMatch || selectedTeam || selectedPlayer) && (
            <div className="flex flex-wrap gap-2">
              <span className="font-mono text-xs text-white/30">Context:</span>
              {selectedMatch && (
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent">
                  ⚽ {selectedMatch.homeTeam?.name} vs {selectedMatch.awayTeam?.name}
                </span>
              )}
              {selectedTeam && (
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  🛡 {selectedTeam.name}
                </span>
              )}
              {selectedPlayer && (
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">
                  👤 {selectedPlayer.name}
                </span>
              )}
            </div>
          )}

          {/* Generate button */}
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              fullWidth
              loading={generate.isPending}
              leftIcon={<Zap className="w-5 h-5" />}
              onClick={handleGenerate}
            >
              Generate {selectedType.label}
            </Button>
            <CreditCost cost={1} />
          </div>

          {/* Result */}
          {result && (
            <GeneratedAssetPreview
              asset={result}
              onNew={() => setResult(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}