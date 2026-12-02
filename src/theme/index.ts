export const colors = {
  light: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    primary: '#E54E41',
    secondary: '#2B2D42',
    accent: '#8D99AE',
    text: '#1A1C20',
    textSecondary: '#6C757D',
    border: '#E9ECEF',
    error: '#DC3545',
    success: '#198754',
    warning: '#FFC107',
    card: '#FFFFFF',
    glass: 'rgba(255, 255, 255, 0.95)',
    inputBg: '#F1F3F5',
    chipActive: '#FEECEB',
    chipInactive: '#F8F9FA',
    tabBar: '#FFFFFF',
  },
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    primary: '#E54E41',
    secondary: '#8D99AE',
    accent: '#2B2D42',
    text: '#F8F9FA',
    textSecondary: '#ADB5BD',
    border: '#2B2B2B',
    error: '#EF5350',
    success: '#66BB6A',
    warning: '#FFA726',
    card: '#1E1E1E',
    glass: 'rgba(30, 30, 30, 0.95)',
    inputBg: '#2C2C2C',
    chipActive: '#3E2423',
    chipInactive: '#1E1E1E',
    tabBar: '#121212',
  },
};

export const gradients = {
  primary: ['#E54E41', '#D63C2F'],
  download: ['#E54E41', '#2B2D42'],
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
