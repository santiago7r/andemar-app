// Tokens de diseño de Andemar (fuente de verdad: design/REGLAS-DE-DISENO.md y tokens.json)

export const tokens = {
  colors: {
    // Marca
    surface100: '#FBF8F3',
    surface200: '#F1E9D8',
    ink: '#1E2A24',
    muted: '#4A5A52',
    brand: '#0E7C90',
    brandDark: '#1B4D3E',
    accent: '#FF6B4A', // Solo como fondo
    accentGold: '#D9A441',

    // Derivados
    sand: '#E3D7BE',
    faint: '#6B7872',
    brandTint: '#E3F1F3',
    goldTint: '#F7EBCD',
    coralTint: '#FFE8E0',
    coralInk: '#C73E1D',
    coralDeep: '#A8330F',
    goldLight: '#E8C57F',
    mist: '#BFD3CB',
    white: '#FFFFFF',
  },
  radii: {
    sm: 8,
    md: 16,
    lg: 28,
  },
  spacing: {
    space2: 8,
    space4: 16,
    space8: 32,
    space12: 48,
  },
  typography: {
    frauncesSemiBold: 'Fraunces_600SemiBold',
    interRegular: 'Inter_400Regular',
    interMedium: 'Inter_500Medium',
    interSemiBold: 'Inter_600SemiBold',
    interBold: 'Inter_700Bold',
  },
} as const;

export type Tokens = typeof tokens;
export default tokens;
