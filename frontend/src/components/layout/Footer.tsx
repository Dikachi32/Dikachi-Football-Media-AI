import { useState } from 'react';
import { Twitter, Linkedin, Facebook, Github, Mail } from 'lucide-react';

const LINKS = [
  { label: 'X / Twitter', href: 'https://x.com/Baron_dikachi', Icon: Twitter },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dikachi-baron-a4a380356', Icon: Linkedin },
  { label: 'Facebook', href: 'https://www.facebook.com/share/18H6wLY1fW/', Icon: Facebook },
  { label: 'GitHub', href: 'https://github.com/Dikachi32', Icon: Github },
  { label: 'Email', href: 'mailto:francisonyedikachiagwu32@gmail.com', Icon: Mail },
];

function Avatar() {
  const [err, setErr] = useState(false);
  return (
    <div style={{ width: 48, height: 48, borderRadius: '50%', border: '2px solid #38BDF8', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {err ? (
        <span style={{ background: '#1B2430', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff' }}>DB</span>
      ) : (
        <img src="https://unavatar.io/twitter/Baron_dikachi" alt="Dikachi Baron" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setErr(true)} />
      )}
    </div>
  );
}

export default function Footer() {
  return (
    <footer style={{ background: '#0B0F19', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 'auto' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px' }}>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 32 }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Avatar />
            <div>
              <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Built By</p>
              <p style={{ fontFamily: 'Fraunces, serif', fontWeight: 700, color: '#fff', fontSize: 18 }}>Dikachi Baron</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Founder of Dikachi Football Media AI</p>
            </div>
          </div>

          <div>
            <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>Connect</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {LINKS.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: 13, fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' }} onMouseEnter={e => { const el = e.currentTarget; el.style.color = '#38BDF8'; el.style.borderColor = 'rgba(56,189,248,0.3)'; }} onMouseLeave={e => { const el = e.currentTarget; el.style.color = 'rgba(255,255,255,0.5)'; el.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                  <Icon size={14} />
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </div>

        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 32, paddingTop: 24, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>© 2026 Dikachi Football Media AI · Dikachi Baron · All rights reserved.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 9999, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: 'rgba(16,185,129,0.8)' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34D399', animation: 'blink 2s ease-in-out infinite' }} />
              Model Active
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: 9999, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' }}>DFM AI v1.0</span>
          </div>
        </div>

      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </footer>
  );
}