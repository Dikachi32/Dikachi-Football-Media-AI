import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Globe, Facebook, Youtube, Instagram, Twitter,
  Clock, Lock, Zap, CheckCircle2, ArrowRight,
  Sparkles, Package,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';

// ── Platform config ───────────────────────────────────────────────────────────

const PLATFORMS = [
  {
    id: 'facebook',
    name: 'Facebook',
    icon: <Facebook className="w-6 h-6" />,
    color: '#1877F2',
    bg: 'bg-[#1877F2]/10',
    border: 'border-[#1877F2]/20',
    iconColor: 'text-[#1877F2]',
    formats: ['Post', 'Reel', 'Story', 'Video'],
    status: 'coming_soon',
    eta: 'Phase 4',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: <Youtube className="w-6 h-6" />,
    color: '#FF0000',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    iconColor: 'text-red-500',
    formats: ['Video', 'Short', 'Community Post'],
    status: 'coming_soon',
    eta: 'Phase 4',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: (
      <span className="font-heading font-black text-white text-xl leading-none">T</span>
    ),
    color: '#010101',
    bg: 'bg-white/5',
    border: 'border-white/10',
    iconColor: 'text-white',
    formats: ['Video', 'Photo Carousel'],
    status: 'coming_soon',
    eta: 'Phase 4',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram className="w-6 h-6" />,
    color: '#E1306C',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
    iconColor: 'text-pink-500',
    formats: ['Post', 'Story', 'Reel', 'Caption'],
    status: 'coming_soon',
    eta: 'Phase 4',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    icon: <Twitter className="w-6 h-6" />,
    color: '#1DA1F2',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/20',
    iconColor: 'text-sky-400',
    formats: ['Post', 'Thread', 'Article'],
    status: 'coming_soon',
    eta: 'Phase 4',
  },
];

// ── Publishing roadmap ─────────────────────────────────────────────────────────

const ROADMAP = [
  { phase: 'Phase 1 — Now',  label: 'Research + Scripts + Posters',   done: true  },
  { phase: 'Phase 2 — Now',  label: 'Voiceovers + Analytics',          done: true  },
  { phase: 'Phase 3 — Now',  label: 'Videos + Media Packs',            done: true  },
  { phase: 'Phase 4 — Next', label: 'Direct publishing to all platforms', done: false },
  { phase: 'Phase 5',        label: 'Agency tools + team collaboration', done: false },
  { phase: 'Phase 6',        label: 'Content marketplace + revenue',    done: false },
];

export default function PublishingStudioPage() {
  const navigate = useNavigate();
  const [notifyEmail, setNotifyEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-card border border-white/8 p-8"
        style={{ background: 'linear-gradient(135deg, #0D1422 0%, #1B2430 100%)' }}
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-accent/15 border border-brand-accent/25 flex items-center justify-center">
              <Globe className="w-5 h-5 text-brand-accent" />
            </div>
            <div>
              <p className="label-mono text-brand-accent">Publishing Studio</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="warning">
                  <Clock className="w-3 h-3 mr-1" />
                  Phase 4 — Coming Soon
                </Badge>
              </div>
            </div>
          </div>

          <h1 className="font-heading font-bold text-white text-3xl mb-3">
            Publish directly to every platform
          </h1>
          <p className="text-white/50 text-base max-w-2xl mb-6">
            The Publishing Studio will allow you to post your generated football
            content directly to Facebook, YouTube, TikTok, Instagram, and X —
            all from one dashboard, without switching between apps.
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            {['Direct posting', 'Scheduled publishing', 'Multi-platform push', 'Analytics tracking', 'Auto-captioning', 'Hashtag automation'].map((f) => (
              <span key={f} className="flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/8 text-white/50">
                <Sparkles className="w-3 h-3 text-brand-accent" />
                {f}
              </span>
            ))}
          </div>

          {/* Notify form */}
          {submitted ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 w-fit">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="font-body text-sm text-white/70">
                You'll be notified when Publishing Studio launches.
              </p>
            </div>
          ) : (
            <form onSubmit={handleNotify} className="flex items-center gap-3 max-w-sm">
              <input
                type="email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 h-10 rounded-input bg-surface-raised border border-white/8 px-3 font-body text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-brand-accent/40"
              />
              <Button type="submit" size="sm" leftIcon={<Bell className="w-4 h-4" />}>
                Notify Me
              </Button>
            </form>
          )}
        </div>
      </motion.div>

      {/* Platform cards */}
      <div>
        <p className="label-mono mb-4">Platforms in Development</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PLATFORMS.map((platform, i) => (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={cn(
                'relative rounded-card border p-5 overflow-hidden',
                platform.bg,
                platform.border
              )}
            >
              {/* Lock overlay */}
              <div className="absolute top-3 right-3">
                <Lock className="w-4 h-4 text-white/20" />
              </div>

              <div className={cn('mb-3', platform.iconColor)}>
                {platform.icon}
              </div>

              <p className="font-heading font-semibold text-white text-base mb-1">
                {platform.name}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {platform.formats.map((f) => (
                  <span key={f} className="font-mono text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/40">
                    {f}
                  </span>
                ))}
              </div>

              <Badge variant="warning">
                <Clock className="w-3 h-3 mr-1" />
                {platform.eta}
              </Badge>
            </motion.div>
          ))}
        </div>
      </div>

      {/* What you CAN do now */}
      <Card>
        <CardHeader
          title="Create Content Now"
          description="While publishing is in development, use these studios to generate and export"
          icon={<Zap className="w-4 h-4" />}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { label: 'Content Studio', desc: 'Scripts for every platform', href: ROUTES.STUDIOS.CONTENT, icon: '📝' },
            { label: 'Poster Studio', desc: 'Match graphics & thumbnails', href: ROUTES.STUDIOS.POSTER, icon: '🎨' },
            { label: 'Voice Studio', desc: 'Sports commentary audio', href: ROUTES.STUDIOS.VOICE, icon: '🎙' },
            { label: 'Video Studio', desc: 'Full production scripts', href: ROUTES.STUDIOS.VIDEO, icon: '🎬' },
            { label: 'Media Pack', desc: 'Everything in one click', href: ROUTES.STUDIOS.MEDIA_PACK, icon: '📦' },
            { label: 'Downloads', desc: 'Export all your assets', href: ROUTES.DOWNLOADS, icon: '⬇️' },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.href)}
              className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/8 hover:bg-white/6 hover:border-white/15 transition-all text-left group"
            >
              <span className="text-2xl shrink-0">{item.icon}</span>
              <div className="min-w-0">
                <p className="font-body text-sm font-medium text-white group-hover:text-brand-accent transition-colors">
                  {item.label}
                </p>
                <p className="font-mono text-xs text-white/30">{item.desc}</p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/20 group-hover:text-brand-accent ml-auto shrink-0 transition-colors" />
            </button>
          ))}
        </div>
      </Card>

      {/* Roadmap */}
      <Card>
        <CardHeader
          title="Product Roadmap"
          description="Where Dikachi Football Media AI is headed"
          icon={<Package className="w-4 h-4" />}
        />
        <div className="space-y-3">
          {ROADMAP.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className={cn(
                'w-6 h-6 rounded-full border flex items-center justify-center shrink-0',
                item.done
                  ? 'bg-emerald-500/20 border-emerald-500/40'
                  : 'bg-white/5 border-white/15'
              )}>
                {item.done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Clock className="w-3 h-3 text-white/30" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-mono text-xs text-white/30 mb-0.5">{item.phase}</p>
                <p className={cn(
                  'font-body text-sm',
                  item.done ? 'text-white' : 'text-white/50'
                )}>
                  {item.label}
                </p>
              </div>
              {item.done && <Badge variant="active">Live</Badge>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Bell({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}