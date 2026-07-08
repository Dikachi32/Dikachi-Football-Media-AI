import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, Image as ImageIcon, Video, Mic, FileText,
  Package, Trash2, ExternalLink, Copy, CheckCircle2,
  Search, Filter,
} from 'lucide-react';
import { useAssets, useDeleteAsset, useTrackDownload } from '@hooks/useAssets';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { Input } from '@components/ui/Input';
import { EmptyState } from '@components/ui/EmptyState';
import { cn } from '@utils/cn';
import { formatRelativeTime } from '@utils/format';
import type { AssetType, GeneratedAsset } from '@/types';

type FilterTab = 'all' | 'images' | 'videos' | 'audio' | 'scripts' | 'packs';

const TABS: { id: FilterTab; label: string; icon: React.ReactNode; types: AssetType[] }[] = [
  { id: 'all',     label: 'All',      icon: <Filter className="w-3.5 h-3.5" />,      types: [] },
  { id: 'scripts', label: 'Scripts',  icon: <FileText className="w-3.5 h-3.5" />,    types: ['script', 'social_post', 'analysis', 'report'] },
  { id: 'images',  label: 'Images',   icon: <ImageIcon className="w-3.5 h-3.5" />,   types: ['poster', 'thumbnail', 'wallpaper', 'lineup', 'player_motm', 'result_card'] },
  { id: 'audio',   label: 'Audio',    icon: <Mic className="w-3.5 h-3.5" />,         types: ['voiceover'] },
  { id: 'videos',  label: 'Videos',   icon: <Video className="w-3.5 h-3.5" />,       types: ['video'] },
  { id: 'packs',   label: 'Media Packs', icon: <Package className="w-3.5 h-3.5" />,  types: ['media_pack'] },
];

const TYPE_ICONS: Record<string, React.ReactNode> = {
  script: <FileText className="w-4 h-4" />,
  social_post: <FileText className="w-4 h-4" />,
  analysis: <FileText className="w-4 h-4" />,
  report: <FileText className="w-4 h-4" />,
  poster: <ImageIcon className="w-4 h-4" />,
  thumbnail: <ImageIcon className="w-4 h-4" />,
  wallpaper: <ImageIcon className="w-4 h-4" />,
  lineup: <ImageIcon className="w-4 h-4" />,
  player_motm: <ImageIcon className="w-4 h-4" />,
  result_card: <ImageIcon className="w-4 h-4" />,
  voiceover: <Mic className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
  media_pack: <Package className="w-4 h-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  script: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  social_post: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  analysis: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  report: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  poster: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
  thumbnail: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  wallpaper: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20',
  lineup: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  player_motm: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  result_card: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  voiceover: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  video: 'text-red-400 bg-red-500/10 border-red-500/20',
  media_pack: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

export default function DownloadsPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');

  const activeTabConfig = TABS.find((t) => t.id === activeTab)!;
  const { data, isLoading } = useAssets({
    type: activeTabConfig.types.length === 1 ? activeTabConfig.types[0] : undefined,
    limit: 50,
  });

  const deleteAsset = useDeleteAsset();
  const trackDownload = useTrackDownload();

  let assets = data?.data ?? [];

  // Client-side filter for multi-type tabs
  if (activeTabConfig.types.length > 1) {
    assets = assets.filter((a) => activeTabConfig.types.includes(a.type));
  }

  if (search) {
    assets = assets.filter((a) =>
      a.title.toLowerCase().includes(search.toLowerCase())
    );
  }

  const handleDownload = (asset: GeneratedAsset) => {
    trackDownload.mutate(asset.id);
    if (asset.fileUrl) {
      window.open(asset.fileUrl, '_blank');
    } else if (asset.content) {
      const blob = new Blob([asset.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${asset.title}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Download Center</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          All Generated Assets
        </h1>
        <p className="text-white/40 text-sm mt-1">
          View, download, and manage everything you've created.
        </p>
      </div>

      {/* Search + Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            leftIcon={<Search className="w-4 h-4" />}
            fullWidth
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-raised border border-white/8 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-body whitespace-nowrap transition-all',
                activeTab === tab.id
                  ? 'bg-brand-accent text-white'
                  : 'text-white/50 hover:text-white/80'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Asset list */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-card bg-surface-raised border border-white/5 animate-pulse" />
          ))}
        </div>
      ) : assets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {assets.map((asset) => (
              <AssetRow
                key={asset.id}
                asset={asset}
                onDownload={() => handleDownload(asset)}
                onDelete={() => deleteAsset.mutate(asset.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState
          icon={<Download className="w-6 h-6" />}
          title="No assets yet"
          description={
            search
              ? `No assets match "${search}".`
              : 'Generated content from the studios will appear here.'
          }
        />
      )}
    </div>
  );
}

function AssetRow({
  asset,
  onDownload,
  onDelete,
}: {
  asset: GeneratedAsset;
  onDownload: () => void;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const typeColor = TYPE_COLORS[asset.type] ?? 'text-white/40 bg-white/5 border-white/8';

  const handleCopy = async () => {
    if (!asset.content) return;
    await navigator.clipboard.writeText(asset.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      layout
    >
      <Card className="hover:border-white/15 transition-colors">
        <div className="flex items-start gap-4">
          {/* Thumbnail / Icon */}
          {asset.fileUrl && (asset.type === 'poster' || asset.type === 'thumbnail' || asset.type === 'wallpaper' || asset.type === 'lineup' || asset.type === 'player_motm' || asset.type === 'result_card') ? (
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/8 shrink-0 bg-black/20">
              <img src={asset.fileUrl} alt={asset.title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className={cn('w-12 h-12 rounded-xl border flex items-center justify-center shrink-0', typeColor)}>
              {TYPE_ICONS[asset.type] ?? <FileText className="w-4 h-4" />}
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-heading font-semibold text-white text-sm truncate">
                  {asset.title}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant="default">{asset.type.replace(/_/g, ' ')}</Badge>
                  <span className="font-mono text-xs text-white/30">
                    {formatRelativeTime(asset.createdAt)}
                  </span>
                  {asset.creditsCost > 0 && (
                    <span className="font-mono text-xs text-white/25">
                      · {asset.creditsCost}cr
                    </span>
                  )}
                  {asset.downloadCount > 0 && (
                    <span className="font-mono text-xs text-white/25">
                      · {asset.downloadCount} download{asset.downloadCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Audio player */}
            {asset.fileUrl && asset.type === 'voiceover' && (
              <audio controls className="w-full mt-3 h-8" src={asset.fileUrl} />
            )}

            {/* Content preview */}
            {asset.content && asset.type !== 'media_pack' && (
              <p className="font-body text-xs text-white/40 mt-2 line-clamp-2">
                {asset.content.slice(0, 160)}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 mt-3">
              <Button
                variant="secondary"
                size="xs"
                leftIcon={<Download className="w-3 h-3" />}
                onClick={onDownload}
              >
                Download
              </Button>
              {asset.content && (
                <Button
                  variant="ghost"
                  size="xs"
                  leftIcon={copied ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  onClick={handleCopy}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              )}
              {asset.fileUrl && (
                <Button
                  variant="ghost"
                  size="xs"
                  leftIcon={<ExternalLink className="w-3 h-3" />}
                  onClick={() => window.open(asset.fileUrl, '_blank')}
                >
                  Open
                </Button>
              )}
              <Button
                variant="ghost"
                size="xs"
                className={cn(
                  'ml-auto',
                  confirmDelete ? 'text-red-400' : 'text-white/30'
                )}
                leftIcon={<Trash2 className="w-3 h-3" />}
                onClick={() => {
                  if (confirmDelete) {
                    onDelete();
                  } else {
                    setConfirmDelete(true);
                    setTimeout(() => setConfirmDelete(false), 3000);
                  }
                }}
              >
                {confirmDelete ? 'Confirm delete?' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}