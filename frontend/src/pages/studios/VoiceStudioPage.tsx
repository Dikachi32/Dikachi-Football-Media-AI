import { useState } from 'react';
import { Mic, Zap, Play } from 'lucide-react';
import { useGenerateVoice } from '@hooks/useGenerate';
import { GeneratedAssetPreview } from '@components/studios/GeneratedAssetPreview';
import { CreditCost } from '@components/studios/CreditCost';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { cn } from '@utils/cn';
import type { VoiceType, VoiceAccent } from '@services/generate.service';
import type { GeneratedAsset } from '@/types';

const VOICE_TYPES: { id: VoiceType; label: string; icon: string }[] = [
  { id: 'male',   label: 'Male Voice',   icon: '🎙' },
  { id: 'female', label: 'Female Voice', icon: '🎤' },
];

const VOICE_ACCENTS: { id: VoiceAccent; label: string; flag: string; desc: string }[] = [
  { id: 'african',  label: 'African',  flag: '🌍', desc: 'Deep authoritative tone' },
  { id: 'british',  label: 'British',  flag: '🇬🇧', desc: 'Classic sports broadcaster' },
  { id: 'american', label: 'American', flag: '🇺🇸', desc: 'High-energy ESPN style' },
];

const VOICE_PRESETS = [
  { label: 'Match Intro',       text: 'Welcome to tonight\'s match coverage. We have a blockbuster fixture ahead as two of the biggest clubs in European football go head to head in what promises to be a spectacular evening of football.' },
  { label: 'Goal Announcement', text: 'GOOOAL! What a strike! The stadium erupts as the ball hits the back of the net! An absolutely stunning finish from range! The crowd is on their feet!' },
  { label: 'Match Analysis',    text: 'Looking at the tactical setup today, the high press has been absolutely devastating. The midfield control has been exceptional and the defensive solidity gives them a real platform to build from.' },
  { label: 'Transfer News',     text: 'Breaking news in the transfer market today as one of Europe\'s top clubs has made a major move. Sources confirm the deal has been agreed and the player will undergo a medical tomorrow morning.' },
];

export default function VoiceStudioPage() {
  const generate = useGenerateVoice();

  const [voiceType, setVoiceType]   = useState<VoiceType>('male');
  const [accent, setAccent]         = useState<VoiceAccent>('african');
  const [text, setText]             = useState('');
  const [format, setFormat]         = useState<'mp3' | 'wav'>('mp3');
  const [result, setResult]         = useState<GeneratedAsset | null>(null);

  const charCount = text.length;
  const maxChars  = 5000;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estSeconds = Math.ceil(wordCount / 2.5);

  const handleGenerate = () => {
    if (!text.trim()) return;
    generate.mutate(
      { text, voiceType, accent, format },
      { onSuccess: (res) => setResult(res.data) }
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Voice Studio</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Football Voiceover Generator
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Generate sports commentary, match previews and narrations in multiple voices.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Left: Config ─────────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Voice type */}
          <Card padding="sm">
            <CardHeader title="Voice Type" icon={<Mic className="w-4 h-4" />} />
            <div className="grid grid-cols-2 gap-3">
              {VOICE_TYPES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setVoiceType(v.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                    voiceType === v.id
                      ? 'bg-brand-accent/15 border-brand-accent/25 text-white'
                      : 'border-white/8 text-white/40 hover:text-white/70 hover:border-white/15'
                  )}
                >
                  <span className="text-2xl">{v.icon}</span>
                  <span className="font-body text-sm font-medium">{v.label}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Accent */}
          <Card padding="sm">
            <CardHeader title="Accent" description="Choose the broadcasting accent" />
            <div className="space-y-2">
              {VOICE_ACCENTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAccent(a.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-xl border transition-all',
                    accent === a.id
                      ? 'bg-brand-accent/15 border-brand-accent/25'
                      : 'border-white/8 hover:border-white/15'
                  )}
                >
                  <span className="text-xl">{a.flag}</span>
                  <div className="text-left">
                    <p className="font-body text-sm font-medium text-white">{a.label}</p>
                    <p className="font-mono text-xs text-white/40">{a.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Format */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">Output Format</p>
            <div className="grid grid-cols-2 gap-3">
              {(['mp3', 'wav'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={cn(
                    'py-2.5 rounded-xl border font-mono text-sm transition-all',
                    format === f
                      ? 'bg-brand-accent/15 border-brand-accent/25 text-brand-accent'
                      : 'border-white/8 text-white/40 hover:text-white/60'
                  )}
                >
                  .{f.toUpperCase()}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* ── Right: Script input ───────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Presets */}
          <Card padding="sm">
            <p className="font-body text-sm font-medium text-white/70 mb-3">
              Quick Presets
            </p>
            <div className="grid grid-cols-2 gap-2">
              {VOICE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setText(preset.text)}
                  className="px-3 py-2 rounded-xl bg-white/5 border border-white/8 
                           text-left hover:bg-white/8 hover:border-white/15 transition-all"
                >
                  <p className="font-body text-xs font-medium text-white/70">
                    {preset.label}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Text input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-body text-sm text-white/60">Script Text</label>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-white/30">
                  ~{estSeconds}s audio
                </span>
                <span className={cn(
                  'font-mono text-xs',
                  charCount > maxChars * 0.9 ? 'text-amber-400' : 'text-white/30'
                )}>
                  {charCount}/{maxChars}
                </span>
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, maxChars))}
              placeholder="Paste your football script here, or use a preset above..."
              rows={12}
              className="w-full bg-surface-raised border border-white/8 rounded-xl p-4 
                       font-body text-sm text-white placeholder:text-white/25 
                       focus:outline-none focus:border-brand-accent/40 resize-none leading-relaxed"
            />
          </div>

          {/* Stats */}
          {text && (
            <div className="flex items-center gap-4 px-3 py-2 rounded-xl bg-white/3 border border-white/8">
              <div className="text-center">
                <p className="font-heading font-bold text-white text-lg">{wordCount}</p>
                <p className="font-mono text-xs text-white/30">Words</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <p className="font-heading font-bold text-white text-lg">{charCount}</p>
                <p className="font-mono text-xs text-white/30">Chars</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <p className="font-heading font-bold text-white text-lg">{estSeconds}s</p>
                <p className="font-mono text-xs text-white/30">Est. Audio</p>
              </div>
            </div>
          )}

          {/* Generate */}
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              fullWidth
              loading={generate.isPending}
              disabled={!text.trim()}
              leftIcon={<Zap className="w-5 h-5" />}
              onClick={handleGenerate}
            >
              Generate Voiceover
            </Button>
            <CreditCost cost={10} />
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