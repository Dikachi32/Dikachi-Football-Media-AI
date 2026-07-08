import { useState } from 'react';
import { Video, Zap, Info } from 'lucide-react';
import { useGenerateScript } from '@hooks/useGenerate';
import { ContextSelector } from '@components/studios/ContextSelector';
import { GeneratedAssetPreview } from '@components/studios/GeneratedAssetPreview';
import { CreditCost } from '@components/studios/CreditCost';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { cn } from '@utils/cn';
import type { Match, Team, Player } from '@/types';
import type { GeneratedAsset } from '@/types';

const VIDEO_LENGTHS = [
  { id: '30s',   label: '30 Seconds',  desc: 'TikTok / Instagram Reel',   credits: 25 },
  { id: '60s',   label: '60 Seconds',  desc: 'YouTube Short / Facebook',  credits: 25 },
  { id: '3min',  label: '3 Minutes',   desc: 'Match highlights / Preview', credits: 25 },
  { id: '5min',  label: '5 Minutes',   desc: 'Full analysis video',        credits: 25 },
  { id: '10min', label: '10 Minutes',  desc: 'Deep-dive documentary',      credits: 25 },
];

const VIDEO_FORMATS = [
  { id: 'tiktok',    label: 'TikTok',     flag: '🎵', ratio: '9:16' },
  { id: 'instagram', label: 'Instagram',  flag: '📸', ratio: '9:16' },
  { id: 'facebook',  label: 'Facebook',   flag: '👍', ratio: '16:9' },
  { id: 'youtube',   label: 'YouTube',    flag: '▶️', ratio: '16:9' },
];

const VIDEO_STYLES = [
  { id: 'match_preview',  label: 'Match Preview',     desc: 'Pre-match breakdown with stats' },
  { id: 'match_review',   label: 'Match Review',      desc: 'Post-match analysis and ratings' },
  { id: 'tactical',       label: 'Tactical Analysis', desc: 'Formation and strategy breakdown' },
  { id: 'player_focus',   label: 'Player Focus',      desc: 'Individual player spotlight' },
  { id: 'top_moments',    label: 'Top Moments',       desc: 'Best plays and highlights' },
];

export default function VideoStudioPage() {
  const generateScript = useGenerateScript();

  const [length, setLength]           = useState('30s');
  const [format, setFormat]           = useState('tiktok');
  const [style, setStyle]             = useState('match_preview');
  const [selectedMatch, setSelectedMatch]   = useState<Match | null>(null);
  const [selectedTeam, setSelectedTeam]     = useState<Team | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [result, setResult]           = useState<GeneratedAsset | null>(null);

  const selectedFormat = VIDEO_FORMATS.find((f) => f.id === format)!;
  const selectedLength = VIDEO_LENGTHS.find((l) => l.id === length)!;

  // Video generation = generate a detailed video script (AI video gen via OpenAI TTS + images)
  const handleGenerate = () => {
    generateScript.mutate(
      {
        scriptType: style === 'match_preview' ? 'match_preview'
          : style === 'match_review'   ? 'match_review'
          : style === 'player_focus'   ? 'player_spotlight'
          : 'tactical_analysis',
        matchId:  selectedMatch?.id,
        teamId:   selectedTeam?.id,
        playerId: selectedPlayer?.id,
        additionalContext: `Format: ${format} video, Length: ${length}, Style: ${style}. Write a complete video script with scene directions, voiceover text, and on-screen text overlays.`,
      },
      { onSuccess: (res) => setResult(res.data) }
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Video Studio</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Football Video Generator
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Generate complete video scripts and production packages for any platform.
        </p>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-accent/5 border border-brand-accent/15">
        <Info className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
        <p className="font-body text-sm text-white/60">
          <span className="text-white font-medium">Video Studio</span> generates a complete production-ready script with scene directions, voiceover text and on-screen text overlays. Combine with Voice Studio to create the audio track.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Config ───────────────────────────────────────────────────── */}
        <div className="xl:col-span-1 space-y-5">

          {/* Format */}
          <Card padding="sm">
            <CardHeader title="Platform" icon={<Video className="w-4 h-4" />} />
            <div className="grid grid-cols-2 gap-2">
              {VIDEO_FORMATS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 py-3 rounded-xl border transition-all',
                    format === f.id
                      ? 'bg-brand-accent/15 border-brand-accent/25'
                      : 'border-white/8 hover:border-white/15'
                  )}
                >
                  <span className="text-xl">{f.flag}</span>
                  <p className="font-body text-xs font-medium text-white/70">{f.label}</p>
                  <p className="font-mono text-2xs text-white/30">{f.ratio}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Length */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">Video Length</p>
            <div className="space-y-2">
              {VIDEO_LENGTHS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLength(l.id)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all',
                    length === l.id
                      ? 'bg-brand-accent/15 border-brand-accent/25'
                      : 'border-white/8 hover:border-white/15'
                  )}
                >
                  <div className="text-left">
                    <p className="font-body text-sm font-medium text-white">{l.label}</p>
                    <p className="font-mono text-xs text-white/30">{l.desc}</p>
                  </div>
                  <span className="font-mono text-xs text-brand-accent">{l.id}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Style */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">Video Style</p>
            <div className="space-y-2">
              {VIDEO_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    'w-full flex items-start gap-3 p-3 rounded-xl border transition-all text-left',
                    style === s.id
                      ? 'bg-brand-accent/15 border-brand-accent/25'
                      : 'border-transparent hover:bg-white/5'
                  )}
                >
                  <div className={cn(
                    'w-2 h-2 rounded-full mt-1.5 shrink-0',
                    style === s.id ? 'bg-brand-accent' : 'bg-white/20'
                  )} />
                  <div>
                    <p className="font-body text-sm font-medium text-white">{s.label}</p>
                    <p className="font-mono text-xs text-white/30">{s.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Context + Generate ───────────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-5">

          {/* Summary bar */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/8 flex-wrap">
            <span className="font-mono text-xs text-white/40">Generating:</span>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/25 text-brand-accent">
              {selectedFormat.label} {selectedFormat.ratio}
            </span>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/8 text-white/50">
              {selectedLength.label}
            </span>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/8 text-white/50">
              {VIDEO_STYLES.find((s) => s.id === style)?.label}
            </span>
          </div>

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

          {/* Generate */}
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              fullWidth
              loading={generateScript.isPending}
              leftIcon={<Zap className="w-5 h-5" />}
              onClick={handleGenerate}
            >
              Generate Video Script
            </Button>
            <CreditCost cost={25} label="video" />
          </div>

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