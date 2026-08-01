export interface AccentColorPreset {
  id: string;
  name: string;
  color: string; // hex
  hover: string;
  light: string;
  dark: string;
  soft: string;
  border: string;
  glow: string;
}

export const ACCENT_PRESETS: AccentColorPreset[] = [
  {
    id: 'cyan',
    name: 'Electric Cyan',
    color: '#06b6d4',
    hover: '#0891b2',
    light: '#22d3ee',
    dark: '#0e7490',
    soft: 'rgba(6, 182, 212, 0.12)',
    border: 'rgba(6, 182, 212, 0.35)',
    glow: '0 4px 20px rgba(6, 182, 212, 0.25)'
  },
  {
    id: 'emerald',
    name: 'Neon Emerald',
    color: '#10b981',
    hover: '#059669',
    light: '#34d399',
    dark: '#047857',
    soft: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.35)',
    glow: '0 4px 20px rgba(16, 185, 129, 0.25)'
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    color: '#a855f7',
    hover: '#9333ea',
    light: '#c084fc',
    dark: '#7e22ce',
    soft: 'rgba(168, 85, 247, 0.12)',
    border: 'rgba(168, 85, 247, 0.35)',
    glow: '0 4px 20px rgba(168, 85, 247, 0.25)'
  },
  {
    id: 'red',
    name: 'Crimson Red',
    color: '#ef4444',
    hover: '#dc2626',
    light: '#f87171',
    dark: '#b91c1c',
    soft: 'rgba(239, 68, 68, 0.12)',
    border: 'rgba(239, 68, 68, 0.35)',
    glow: '0 4px 20px rgba(239, 68, 68, 0.25)'
  },
  {
    id: 'amber',
    name: 'Solar Amber',
    color: '#f59e0b',
    hover: '#d97706',
    light: '#fbbf24',
    dark: '#b45309',
    soft: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
    glow: '0 4px 20px rgba(245, 158, 11, 0.25)'
  },
  {
    id: 'blue',
    name: 'Vibrant Blue',
    color: '#3b82f6',
    hover: '#2563eb',
    light: '#60a5fa',
    dark: '#1d4ed8',
    soft: 'rgba(59, 130, 246, 0.12)',
    border: 'rgba(59, 130, 246, 0.35)',
    glow: '0 4px 20px rgba(59, 130, 246, 0.25)'
  },
  {
    id: 'pink',
    name: 'Hot Pink',
    color: '#ec4899',
    hover: '#db2777',
    light: '#f472b6',
    dark: '#be185d',
    soft: 'rgba(236, 72, 153, 0.12)',
    border: 'rgba(236, 72, 153, 0.35)',
    glow: '0 4px 20px rgba(236, 72, 153, 0.25)'
  },
  {
    id: 'orange',
    name: 'Blaze Orange',
    color: '#f97316',
    hover: '#ea580c',
    light: '#fb923c',
    dark: '#c2410c',
    soft: 'rgba(249, 115, 22, 0.12)',
    border: 'rgba(249, 115, 22, 0.35)',
    glow: '0 4px 20px rgba(249, 115, 22, 0.25)'
  },
  {
    id: 'indigo',
    name: 'Deep Indigo',
    color: '#6366f1',
    hover: '#4f46e5',
    light: '#818cf8',
    dark: '#4338ca',
    soft: 'rgba(99, 102, 241, 0.12)',
    border: 'rgba(99, 102, 241, 0.35)',
    glow: '0 4px 20px rgba(99, 102, 241, 0.25)'
  },
  {
    id: 'silver',
    name: 'Monochrome Silver',
    color: '#94a3b8',
    hover: '#64748b',
    light: '#cbd5e1',
    dark: '#475569',
    soft: 'rgba(148, 163, 184, 0.12)',
    border: 'rgba(148, 163, 184, 0.35)',
    glow: '0 4px 20px rgba(148, 163, 184, 0.25)'
  }
];

export const getSavedAccentId = (): string => {
  const saved = localStorage.getItem('macrotrack_accent_color');
  if (saved && ACCENT_PRESETS.some(p => p.id === saved)) return saved;
  return 'cyan';
};

export const applyAccentColor = (presetId: string): AccentColorPreset => {
  const found = ACCENT_PRESETS.find(p => p.id === presetId) || ACCENT_PRESETS[0];
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', found.color);
    root.style.setProperty('--accent-hover', found.hover);
    root.style.setProperty('--accent-light', found.light);
    root.style.setProperty('--accent-dark', found.dark);
    root.style.setProperty('--accent-soft', found.soft);
    root.style.setProperty('--accent-soft-hover', found.soft.replace('0.12', '0.22'));
    root.style.setProperty('--accent-border', found.border);
    root.style.setProperty('--accent-glow', found.glow);
  }
  localStorage.setItem('macrotrack_accent_color', found.id);
  return found;
};
