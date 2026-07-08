import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Zap, CheckCircle2, FileText, Image,
  Mic, Video, BarChart3, Download, AlertCircle,
} from 'lucide-react';
import { useGenerateMediaPack } from '@hooks/useGenerate';
import { useMatches, useCompetitions } from '@hooks/useFootballData';
import { CreditCost } from '@components/studios/CreditCost';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { cn } from '@utils/cn';
import type { Match } from '@/types';
import type { ScriptType } from '@services/generate.service';

type PackResult = {
  asset: { id: string; title: string; creditsCost: number };
  results: Record<string, unknown>;
  errors: string[];
};

const SCRIPT_OPTIONS: { id: ScriptType; label: string; icon: string }[] = [
  { id: 'match_preview',     label: 'Match Preview',    icon: '📝' },
  { id: 'match_review',      label: 'Match Review',     icon: '📊' },
  { id: 'tiktok_script',     label: 'TikTok Script',    icon: '🎵' },
  { id: 'youtube_script',    label: 'YouTube Script',   icon: '▶️' },
  { id: 'facebook_post',     label: 'Facebook Post',    icon: '👍' },
  { id: 'instagram_caption', label: 'Instagram Caption',icon: '📸' },
  { id: 'x_post',            label: 'X Post',           icon: '𝕏'  },
  { id: 'tactical_analysis', label: 'Tactical Analysis',icon: '🎯' },
];

export default function MediaPackPage() {
  const generate = useGenerateMediaPack();
  const { data: competitions } = useCompetitions();
  const [competitionId, setCompetitionId] = useState<number | undefined>();

  const { data: matchesData } = useMatches(
    competitionId ? { competitionId, limit: 15 } : { limit: 10 }
  );
  const matches = (matchesData as { data: Match[] } | undefined)?.data ?? [];

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedScripts, setSelectedScripts] = useState<ScriptType[]>([
    'match_preview', 'tiktok_script', 'facebook_post',
  ]);
  const [includePoster, setIncludePoster]         = useState(true);
  const [includeVoiceover, setIncludeVoiceover]   = useState(true);
  const [includeVideo, setIncludeVideo]           = useState(false);
  const [packResult, setPackResult]               = useState<PackResult | null>(null);

  const toggleScript = (id: ScriptType) => {
    setSelectedScripts((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // Calculate estimated cost
  const estimatedCost =
    selectedScripts.length * 1 +
    (includePoster ? 5 : 0) +
    (includeVoiceover ? 10 : 0) +
    (includeVideo ? 25 : 0);
  const usesPackBundle = estimatedCost >= 30;
  const finalCost = usesPackBundle ? 50 : estimatedCost;

  const handleGenerate = () => {
    if (!selectedMatch) return;
    generate.mutate(
      {
        matchId: selectedMatch.id,
        scriptTypes: selectedScripts,
        includePoster,
        includeVoiceover,
        includeVideo,
      },
      {
        onSuccess: (res) => setPackResult(res.data as PackResult),
      }
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center">
            <Package className="w-4 h-4 text-sky-400" />
          </div>
          <p className="label-mono text-sky-400">Media Pack Studio</p>
          <Badge variant="accent">FLAGSHIP FEATURE</Badge>
        </div>
        <h1 className="font-heading font-bold text-white text-2xl">
          One-Click Full Media Pack
        </h1>
        <p className="text-white/40 text-sm mt-1 max-w-2xl">
          Select a match and generate everything at once — scripts, poster, voiceover and video script delivered as a complete media package.
        </p>
      </div>

      {/* Pack contents visual */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: <FileText className="w-5 h-5" />, label: 'Scripts',    color: 'text-blue-400',   bg: 'bg-blue-500/10',  border: 'border-blue-500/20'  },
          { icon: <Image     className="w-5 h-5" />, label: 'Poster',     color: 'text-pink-400',   bg: 'bg-pink-500/10',  border: 'border-pink-500/20'  },
          { icon: <Mic       className="w-5 h-5" />, label: 'Voiceover',  color: 'text-purple-400', bg: 'bg-purple-500/10',border: 'border-purple-500/20'},
          { icon: <Video     className="w-5 h-5" />, label: 'Video',      color: 'text-amber-400',  bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
        ].map((item) => (
          <div
            key={item.label}
            className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border', item.bg, item.border)}
          >
            <span className={item.color}>{item.icon}</span>
            <span className={cn('font-mono text-xs', item.color)}>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Left: Match selection ─────────────────────────────────────── */}
        <div className="xl:col-span-1 space-y-5">

          {/* Competition filter */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">
              Filter by Competition
            </p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              <button
                onClick={() => setCompetitionId(undefined)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left border transition-all',
                  !competitionId
                    ? 'bg-brand-accent/15 border-brand-accent/25 text-white'
                    : 'border-transparent text-white/50 hover:bg-white/5'
                )}
              >
                <span>🌐</span>
                <span className="font-body text-sm">All Competitions</span>
              </button>
              {competitions?.map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => setCompetitionId(comp.id)}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left border transition-all',
                    competitionId === comp.id
                      ? 'bg-brand-accent/15 border-brand-accent/25 text-white'
                      : 'border-transparent text-white/50 hover:bg-white/5'
                  )}
                >
                  <span>{comp.flag}</span>
                  <span className="font-body text-sm truncate">{comp.name}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Match list */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">
              Select Match
            </p>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {matches.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-4">
                  No matches found
                </p>
              ) : (
                matches.map((match) => (
                  <button
                    key={match.id}
                    onClick={() => setSelectedMatch(match)}
                    className={cn(
                      'w-full p-3 rounded-xl text-left border transition-all',
                      selectedMatch?.id === match.id
                        ? 'bg-brand-accent/15 border-brand-accent/25'
                        : 'border-white/5 hover:border-white/15 hover:bg-white/3'
                    )}
                  >
                    <p className="font-body text-sm font-medium text-white truncate">
                      {match.homeTeam?.name} vs {match.awayTeam?.name}
                    </p>
                    <p className="font-mono text-xs text-white/30 mt-0.5">
                      {match.competition?.name}
                      {match.matchDate &&
                        ` · ${new Date(match.matchDate).toLocaleDateString()}`}
                    </p>
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* ── Right: Content selection + generate ──────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Selected match banner */}
          <AnimatePresence mode="wait">
            {selectedMatch ? (
              <motion.div
                key={selectedMatch.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-brand-accent/8 border border-brand-accent/20"
              >
                <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0" />
                <div>
                  <p className="font-heading font-semibold text-white text-sm">
                    {selectedMatch.homeTeam?.name} vs {selectedMatch.awayTeam?.name}
                  </p>
                  <p className="font-mono text-xs text-white/40">
                    {selectedMatch.competition?.name}
                    {selectedMatch.matchDate &&
                      ` · ${new Date(selectedMatch.matchDate).toDateString()}`}
                  </p>
                </div>
                <Badge variant="active" className="ml-auto">Match Selected</Badge>
              </motion.div>
            ) : (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/8 border-dashed">
                <AlertCircle className="w-5 h-5 text-white/20 shrink-0" />
                <p className="font-body text-sm text-white/30">
                  Select a match from the left panel to continue
                </p>
              </div>
            )}
          </AnimatePresence>

          {/* Script selection */}
          <Card padding="sm">
            <CardHeader
              title="Scripts to Generate"
              description="Select which content formats to include"
              icon={<FileText className="w-4 h-4" />}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SCRIPT_OPTIONS.map((opt) => {
                const selected = selectedScripts.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleScript(opt.id)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-all',
                      selected
                        ? 'bg-brand-accent/15 border-brand-accent/25'
                        : 'border-white/8 hover:border-white/15'
                    )}
                  >
                    <span className="text-xl">{opt.icon}</span>
                    <p className="font-mono text-xs text-white/60 leading-tight">
                      {opt.label}
                    </p>
                    {selected && (
                      <CheckCircle2 className="w-3 h-3 text-brand-accent" />
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Media toggles */}
          <Card padding="sm">
            <CardHeader
              title="Media Assets"
              description="Toggle additional assets to include"
              icon={<Package className="w-4 h-4" />}
            />
            <div className="space-y-3">
              {[
                { key: 'poster', label: 'Match Poster', desc: 'AI-generated match graphic', icon: <Image className="w-4 h-4" />, color: 'text-pink-400', value: includePoster, set: setIncludePoster, cost: 5 },
                { key: 'voice',  label: 'Voiceover',    desc: 'Preview narration audio',    icon: <Mic className="w-4 h-4" />,   color: 'text-purple-400',value: includeVoiceover, set: setIncludeVoiceover, cost: 10 },
                { key: 'video',  label: 'Video Script', desc: 'Full production script',     icon: <Video className="w-4 h-4" />, color: 'text-amber-400', value: includeVideo,    set: setIncludeVideo,    cost: 25 },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/8"
                >
                  <div className="flex items-center gap-3">
                    <span className={item.color}>{item.icon}</span>
                    <div>
                      <p className="font-body text-sm font-medium text-white">{item.label}</p>
                      <p className="font-mono text-xs text-white/30">{item.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-white/30">+{item.cost}cr</span>
                    <button
                      onClick={() => item.set(!item.value)}
                      className={cn(
                        'relative w-11 h-6 rounded-full transition-all border',
                        item.value
                          ? 'bg-brand-accent border-brand-accent'
                          : 'bg-white/10 border-white/20'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all',
                          item.value ? 'left-5' : 'left-0.5'
                        )}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Cost summary */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/8">
            <div>
              <p className="font-heading font-semibold text-white text-sm">
                Estimated Pack Cost
              </p>
              <p className="font-mono text-xs text-white/40 mt-0.5">
                {selectedScripts.length} scripts + media
                {usesPackBundle && ' · Bundle pricing applied'}
              </p>
            </div>
            <CreditCost cost={finalCost} label="pack" />
          </div>

          {/* Generate */}
          <Button
            size="lg"
            fullWidth
            loading={generate.isPending}
            disabled={!selectedMatch || selectedScripts.length === 0}
            leftIcon={<Zap className="w-5 h-5" />}
            onClick={handleGenerate}
            className="h-14 text-base"
          >
            Generate Full Media Pack
          </Button>

          {/* Pack result */}
          <AnimatePresence>
            {packResult && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-card border border-emerald-500/20 bg-emerald-500/5 overflow-hidden"
              >
                <div className="flex items-center gap-3 px-5 py-4 border-b border-white/8">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">
                      Media Pack Generated
                    </p>
                    <p className="font-mono text-xs text-white/30">
                      {packResult.asset.title}
                    </p>
                  </div>
                  {packResult.errors.length > 0 && (
                    <Badge variant="warning" className="ml-auto">
                      {packResult.errors.length} error(s)
                    </Badge>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  {Object.entries(packResult.results)
                    .filter(([k]) => k !== 'matchTitle')
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="p-3 rounded-xl bg-white/3 border border-white/8"
                      >
                        <p className="font-mono text-xs text-brand-accent mb-2 uppercase tracking-widest">
                          {key.replace(/_/g, ' ')}
                        </p>
                        {key.endsWith('_url') ? (
                          
                            href={String(value)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-brand-accent hover:underline"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download {key.replace('_url', '').replace(/_/g, ' ')}
                          </a>
                        ) : (
                          <p className="font-body text-sm text-white/70 line-clamp-4 leading-relaxed">
                            {String(value).slice(0, 300)}
                            {String(value).length > 300 && '...'}
                          </p>
                        )}
                      </div>
                    ))}
                </div>

                {packResult.errors.length > 0 && (
                  <div className="px-5 pb-4">
                    <p className="font-mono text-xs text-amber-400 mb-2">Failed items:</p>
                    {packResult.errors.map((e, i) => (
                      <p key={i} className="font-mono text-xs text-white/30">· {e}</p>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}