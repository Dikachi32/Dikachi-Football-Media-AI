import { motion } from 'framer-motion';

interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export default function PageLoader({
  message = 'Loading...',
  fullScreen = true,
}: PageLoaderProps) {
  return (
    <div
      className={`
        flex items-center justify-center bg-brand-primary
        ${fullScreen ? 'min-h-screen' : 'min-h-64'}
      `}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-5"
      >
        {/* Animated D logo */}
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-2xl bg-brand-accent/20 animate-ping" />
          <div className="relative w-14 h-14 rounded-2xl bg-brand-accent flex items-center justify-center">
            <span className="font-heading font-black text-white text-2xl">D</span>
          </div>
        </div>

        {/* Spinner ring */}
        <div className="relative w-8 h-8">
          <div className="absolute inset-0 rounded-full border-2 border-white/8" />
          <div className="absolute inset-0 rounded-full border-2 border-brand-accent border-t-transparent animate-spin" />
        </div>

        {/* Message */}
        <div className="flex items-center gap-2">
          <span
            className="w-1.5 h-1.5 rounded-full bg-brand-accent"
            style={{ animation: 'blink 1.5s ease-in-out infinite' }}
          />
          <p className="font-mono text-xs text-white/40 uppercase tracking-widest">
            {message}
          </p>
        </div>
      </motion.div>
    </div>
  );
}