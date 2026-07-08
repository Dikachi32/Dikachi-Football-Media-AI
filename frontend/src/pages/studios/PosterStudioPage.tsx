import { useState } from 'react';
import { motion } from 'framer-motion';
import { Image, Zap, Download } from 'lucide-react';
import { useGeneratePoster } from '@hooks/useGenerate';
import { ContextSelector } from '@components/studios/ContextSelector';
import { GeneratedAssetPreview } from '@components/studios/GeneratedAssetPreview';
import { CreditCost } from '@components/studios/CreditCost';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { cn } from '@utils/cn';
import type { Match, Team, Player } from '@/types';
import type { PosterTemplate } from '@services/generate.service';
import type { GeneratedAsset } from '@/types';

const POSTER_TEMPLATES: {
  id: PosterTemplate;
  label: string;
  description: string;
  aspect: string;
  icon: string;
  requires: ('match' | 'player' | 'team')[];
}[] = [
  { id: 'match_poster',   label: 'Match Poster',        description: 'Pre-match or fixture announcement poster',  aspect: '1:1',  icon: '⚽', requires: ['match']          },
  { id: 'result_graphic', label: 'Result Graphic',      description: 'Final score result card with team logos',    aspect: '1:1',  icon: '🏆', requires: ['match']          },
  { id: 'lineup',         label: 'Lineup Graphic',      description: 'Starting XI formation layout',               aspect: '9:16', icon: '📋', requires: ['match']          },
  { id: 'thumbnail',      label: 'YouTube Thumbnail',   description: 'Click-worthy video thumbnail',               aspect: '16:9', icon: '📹', requires: ['match']          },
  { id: 'player_poster',  label: 'Player Poster',       description: 'Individual player action poster',            aspect: '9:16', icon: '🌟', requires: ['player']         },
  { id: 'player_motm',    label: 'Player of the Match', description: 'MOTM award graphic with gold design',        aspect: '1:1',  icon: '🥇', requires: ['player', 'match'] },
  { id: 'player_card',    label: 'Player Card',         description: 'Trading card style player graphic',          aspect: '2:3',  icon: '🃏', requires: ['player']         },
  { id: 'wallpaper',      label: 'Wallpaper',           description: 'Desktop or mobile wallpaper',                aspect: '16:9', icon: '🖼', requires: ['player', 'team'] },
];

export default function PosterStudioPage() {
  const generate = useGeneratePoster();

  const [selectedTemplate, setSelectedTemplate] = useState<PosterTemplate>('match_poster');
  const [selectedMatch, setSelectedMatch]     = useState<Match | null>(null);
  const [selectedTeam, setSelectedTeam]       = useState<Team | null>(null);
  const [selectedPlayer, setSelectedPlayer]   = useState<Player | null>(null);
  const [customText, setCustomText]           = useState('');
  const [result, setResult]                   = useState<GeneratedAsset | null>(null);

  const tpl = POSTER_TEMPLATES.find((t) => t.id === selectedTemplate)!;

  const handleGenerate = () => {
    generate.mutate(
      {
        template: selectedTemplate,
        matchId:  selectedMatch?.id,
        teamId:   selectedTeam?.id,
        playerId: selectedPlayer?.id,
        customText: customText || undefined,
      },
      { onSuccess: (res) => setResult(res.data) }
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Poster Studio</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Football Graphics Generator
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Generate professional match posters, player cards, lineups and wallpapers.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Template selector ──────────────────────────────────────────── */}
        <div className="xl:col-span-1">
          <Card padding="sm">
            <CardHeader title="Template" icon={<Image className="w-4 h-4" />} />
            <div className="grid grid-cols-1 gap-2">
              {POSTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl.id)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl text-left transition-all border',
                    selectedTemplate === tpl.id
                      ? 'bg-brand-accent/15 border-brand-accent/25'
                      : 'border-transparent hover:bg-white/5'
                  )}
                >
                  <span className="text-xl shrink-0">{tpl.icon}</span>
                  <div className="min-w-0">
                    <p className="font-body text-sm font-medium text-white truncate">
                      {tpl.label}
                    </p>
                    <p className="font-mono text-xs text-white/30">{tpl.aspect}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Config + Preview ───────────────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Template info */}
          <motion.div
            key={selectedTemplate}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 p-5 rounded-card border border-white/8 bg-white/3"
          >
            <span className="text-3xl">{tpl.icon}</span>
            <div>
              <p className="font-heading font-semibold text-white">{tpl.label}</p>
              <p className="font-body text-sm text-white/50">{tpl.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-xs text-white/30">Aspect: {tpl.aspect}</span>
                <span className="font-mono text-xs text-white/30">·</span>
                <span className="font-mono text-xs text-white/30">
                  Requires: {tpl.requires.join(' or ')}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Context */}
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

          {/* Custom text */}
          <div>
            <label className="font-body text-sm text-white/60 mb-1.5 block">
              Custom Text <span className="text-white/30">(optional overlay)</span>
            </label>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="e.g. 'Champions League Final' or 'Matchday 32'"
              maxLength={100}
              className="w-full h-10 rounded-input bg-surface-raised border border-white/8 px-3 
                       font-body text-sm text-white placeholder:text-white/25 
                       focus:outline-none focus:border-brand-accent/40"
            />
          </div>

          {/* Generate */}
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              fullWidth
              loading={generate.isPending}
              leftIcon={<Zap className="w-5 h-5" />}
              onClick={handleGenerate}
            >
              Generate {tpl.label}
            </Button>
            <CreditCost cost={5} />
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