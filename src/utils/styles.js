export const GLOBAL_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap');
:root {
  --font-main: 'IBM Plex Sans Arabic', 'SF Pro Arabic', -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', monospace;
  --bg-primary: #0A0E17; --bg-secondary: #111827;
  --card-bg: #141B2D; --card-header-bg: #0F1522;
  --border-color: #1E293B;
  --text-primary: #F1F5F9; --text-secondary: #94A3B8; --text-tertiary: #475569;
  --accent-green: #10B981; --accent-blue: #3B82F6; --accent-red: #EF4444;
  --score-bg: #0F172A; --event-bg: #1A2332;
  --ucl-zone-bg: rgba(59,130,246,0.06);
  --points-bg: rgba(255,255,255,0.06);
  --nav-bg: rgba(10,14,23,0.92);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
::-webkit-scrollbar { display: none; }
@keyframes livePulse { 0%, 100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.8); opacity: 0; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.section-enter > * { animation: slideUp 0.5s cubic-bezier(.4,0,.2,1) both; }
.section-enter > *:nth-child(1) { animation-delay: 0s; }
.section-enter > *:nth-child(2) { animation-delay: 0.06s; }
.section-enter > *:nth-child(3) { animation-delay: 0.12s; }
.section-enter > *:nth-child(4) { animation-delay: 0.18s; }
.section-enter > *:nth-child(5) { animation-delay: 0.24s; }
.section-enter > *:nth-child(6) { animation-delay: 0.30s; }
.league-chip:active { transform: scale(0.95); }
.bottom-tab:active { transform: scale(0.9); }
`;
