import { motion } from 'framer-motion';
import { Download, Copy, CheckCircle2, ExternalLink, Zap } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { formatRelativeTime } from '@utils/format';
import type { GeneratedAsset } from '@/types';

interface GeneratedAssetPreviewProps {
  asset: GeneratedAsset;
  onNew?: () => void;
}

export function GeneratedAssetPreview({ asset, onNew }: GeneratedAssetPreviewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!asset.content) return;
    await navigator.clipboard.writeText(asset.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (asset.fileUrl) {
      window.open(asset.fileUrl, '_blank');
      return;
    }
    if (asset.content) {
      const blob = new Blob([asset.content], { type: 'text/plain' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `${asset.title}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-card border border-emerald-500/20 bg-emerald-500/5 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="font-heading font-semibold text-white text-sm">
              {asset.title}
            </p>
            <p className="font-mono text-xs text-white/30">
              Generated {formatRelativeTime(asset.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="active" dot>Ready</Badge>
          <div className="flex items-center gap-1 font-mono text-xs text-white/30">
            <Zap className="w-3 h-3" />
            {asset.creditsCost}cr
          </div>
        </div>
      </div>

      {/* Content preview */}
      <div className="p-5">
        {/* Image asset */}
        {asset.fileUrl && (asset.type === 'poster' || asset.type === 'thumbnail' || asset.type === 'wallpaper' || asset.type === 'lineup' || asset.type === 'player_motm') && (
          <div className="mb-4 rounded-xl overflow-hidden border border-white/8 bg-black/20">
            <img
              src={asset.fileUrl}
              alt={asset.title}
              className="w-full max-h-80 object-contain"
            />
          </div>
        )}

        {/* Audio asset */}
        {asset.fileUrl && asset.type === 'voiceover' && (
          <div className="mb-4 p-4 rounded-xl bg-white/5 border border-white/8">
            <audio controls className="w-full" src={asset.fileUrl}>
              Your browser does not support audio playback.
            </audio>
          </div>
        )}

        {/* Text content */}
        {asset.content && (
          <div className="relative">
            <div className="max-h-64 overflow-y-auto p-4 rounded-xl bg-black/20 border border-white/8">
              <p className="font-body text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
                {asset.content}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-5 py-4 border-t border-white/8 bg-white/2">
        <div className="flex items-center gap-2">
          {asset.content && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                copied
                  ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  : <Copy className="w-3.5 h-3.5" />
              }
              onClick={handleCopy}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleDownload}
          >
            Download
          </Button>
          {asset.fileUrl && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
              onClick={() => window.open(asset.fileUrl, '_blank')}
            >
              Open
            </Button>
          )}
        </div>
        {onNew && (
          <Button variant="outline" size="sm" onClick={onNew}>
            Generate Another
          </Button>
        )}
      </div>
    </motion.div>
  );
}