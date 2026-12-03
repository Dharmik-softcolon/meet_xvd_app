export const colors = {
  light: {
    background: '#F3F6FB',
    surface: '#FFFFFF',
    primary: '#0284C7',
    secondary: '#0F172A',
    accent: '#06B6D4',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    error: '#E11D48',
    success: '#10B981',
    warning: '#F59E0B',
    card: '#FFFFFF',
    glass: 'rgba(255, 255, 255, 0.94)',
    inputBg: '#EDF2F7',
    chipActive: '#E0F2FE',
    chipInactive: '#F1F5F9',
    tabBar: '#FFFFFF',
  },
  dark: {
    background: '#0B1120',
    surface: '#131C31',
    primary: '#38BDF8',
    secondary: '#94A3B8',
    accent: '#22D3EE',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#1E293B',
    error: '#FB7185',
    success: '#34D399',
    warning: '#FBBF24',
    card: '#131C31',
    glass: 'rgba(19, 28, 49, 0.94)',
    inputBg: '#1E293B',
    chipActive: '#0C4A6E',
    chipInactive: '#1E293B',
    tabBar: '#0F172A',
  },
};

export const gradients = {
  primary: ['#0284C7', '#06B6D4'],
  download: ['#0284C7', '#0F172A'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySm: { fontSize: 14, fontWeight: '500' as const },
  caption: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
  },
};
