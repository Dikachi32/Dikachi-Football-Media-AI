import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#0B0F19', display: 'flex', flexDirection: 'row' }}>

      {/* Mobile top bar */}
      <div style={{ display: 'none' }} className="lg:hidden" />

      {/* Left branding panel — desktop only */}
      <div style={{ flex: '0 0 45%', background: 'linear-gradient(135deg, #0B0F19 0%, #1B2430 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48, position: 'relative', overflow: 'hidden' }} className="hidden lg:flex">

        {/* Grid overlay */}
        <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 900, color: '#fff', fontSize: 18 }}>D</span>
          </div>
          <div>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, color: '#fff', fontSize: 14, lineHeight: 1.2 }}>Dikachi Football</p>
            <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Media AI</p>
          </div>
        </div>

        {/* Hero text */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} style={{ position: 'relative', zIndex: 1, maxWidth: 420 }}>
          <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#3B82F6', marginBottom: 16 }}>Intelligence Behind Every Match</p>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontWeight: 900, color: '#fff', fontSize: 40, lineHeight: 1.15, marginBottom: 20 }}>
            The world's most powerful football media platform
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16, lineHeight: 1.6 }}>
            Generate match analysis, posters, voiceovers, videos, and social content — from one platform.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 40 }}>
            {[{ value: '50+', label: 'Competitions' }, { value: '10+', label: 'AI Agents' }, { value: '1-Click', label: 'Media Pack' }].map((stat) => (
              <div key={stat.label}>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, color: '#fff', fontSize: 24 }}>{stat.value}</p>
                <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.2)', position: 'relative', zIndex: 1 }}>© 2026 Dikachi Football Media AI</p>
      </div>

      {/* Form panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <Outlet />
        </div>
      </div>

    </div>
  );
}