/**
 * LicitaRadar — Design Tokens
 * Fonte de verdade para todas as cores, tipografia e espaçamentos.
 * Alinhado com a logo: "Licita" navy #0A2540 | "Radar" green #00C853
 */

export const colors = {
  // ── Brand Core ──────────────────────────────────────────
  primary:       '#0A2540',   // Navy — "Licita" (confiança, autoridade)
  primaryMid:    '#0D2E4E',   // Cards dark
  primaryLight:  '#1A3A5C',   // Hover / borders dark
  primaryDeep:   '#071829',   // Background dark máximo

  // ── Accent ──────────────────────────────────────────────
  green:         '#00C853',   // Verde — "Radar" (oportunidade, crescimento)
  greenDark:     '#009C40',   // Hover verde
  greenBg:       '#00380F',   // Fundo verde (cards escuros)
  greenGlow:     'rgba(0,200,83,0.20)',

  // ── Light UI ────────────────────────────────────────────
  surface:       '#F5F7FA',   // Background principal (light)
  card:          '#FFFFFF',   // Cards light
  border:        '#E2E8F0',   // Bordas light
  muted:         '#64748B',   // Texto secundário
  mutedLight:    '#94A3B8',   // Texto desativado

  // ── Dark UI ─────────────────────────────────────────────
  darkBg:        '#071829',
  darkCard:      '#0D2E4E',
  darkCardAlt:   '#112240',
  darkBorder:    '#1A3A5C',
  darkText:      '#B8D0E8',   // Texto primário dark
  darkTextMuted: '#6B90B8',   // Texto secundário dark

  // ── Status ──────────────────────────────────────────────
  warning:       '#F59E0B',
  warningBg:     '#451A00',
  error:         '#EF4444',
  errorBg:       '#3D1515',
  success:       '#00C853',
  successBg:     '#00380F',

  // ── Utilitários ─────────────────────────────────────────
  white:         '#FFFFFF',
  black:         '#000000',
  transparent:   'transparent',
} as const;

export const typography = {
  // Famílias
  fontHeading: 'Montserrat',  // Títulos — bold, impactante (como no logo)
  fontBody:    'Inter',       // Corpo — legível, moderno

  // Tamanhos
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  '2xl': 28,
  '3xl': 32,
  '4xl': 40,

  // Pesos
  regular:     '400' as const,
  medium:      '500' as const,
  semibold:    '600' as const,
  bold:        '700' as const,
  extrabold:   '800' as const,
  black:       '900' as const,
} as const;

export const spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 56,
  '6xl': 64,
} as const;

export const radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  '2xl': 24,
  full: 9999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  cardHover: {
    shadowColor: colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  greenGlow: {
    shadowColor: colors.green,
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
} as const;

// Compostos prontos para usar
export const cardDark = {
  backgroundColor: colors.darkCard,
  borderRadius: radius.xl,
  borderWidth: 1,
  borderColor: colors.darkBorder,
  padding: spacing.xl,
} as const;

export const inputDark = (filled: boolean) => ({
  backgroundColor: colors.primaryDeep,
  borderWidth: 1.5,
  borderColor: filled ? colors.green : colors.darkBorder,
  borderRadius: radius.lg,
  padding: spacing.lg,
  color: colors.white,
  fontSize: typography.base,
}) as const;

export const btnPrimary = {
  backgroundColor: colors.green,
  borderRadius: radius.lg,
  paddingVertical: 18,
  alignItems: 'center' as const,
  ...shadows.greenGlow,
} as const;

export const btnOutline = {
  borderWidth: 1.5,
  borderColor: colors.darkBorder,
  borderRadius: radius.lg,
  paddingVertical: 18,
  alignItems: 'center' as const,
} as const;
