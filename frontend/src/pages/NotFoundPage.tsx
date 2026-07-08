import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@components/ui/Button';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-primary flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full text-center"
      >
        {/* Large 404 */}
        <div className="relative mb-8">
          <p className="font-heading font-black text-[120px] md:text-[160px] leading-none text-white/3 select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl">⚽</span>
          </div>
        </div>

        <p className="label-mono text-brand-accent mb-3">Page Not Found</p>
        <h1 className="font-heading font-bold text-white text-2xl md:text-3xl mb-4">
          The ball went out of play
        </h1>
        <p className="text-white/50 text-sm mb-8 leading-relaxed">
          The page you're looking for doesn't exist. It may have been moved,
          deleted, or you may have mistyped the URL.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Button
            leftIcon={<Home className="w-4 h-4" />}
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>

        {/* Quick links */}
        <div className="mt-10 pt-6 border-t border-white/8">
          <p className="font-mono text-xs text-white/30 mb-4 uppercase tracking-widest">
            Or go directly to
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: 'Matches', href: '/matches' },
              { label: 'Research', href: '/research' },
              { label: 'Content Studio', href: '/studios/content' },
              { label: 'Downloads', href: '/downloads' },
            ].map((link) => (
              <button
                key={link.href}
                onClick={() => navigate(link.href)}
                className="font-mono text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/8 text-white/50 hover:text-white hover:border-white/20 transition-all"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}