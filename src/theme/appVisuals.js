import { colors } from '../assets';

const visualEntries = [
  {
    match: ['netflix', 'adobe', 'youtube', 'video', 'streaming', 'ott'],
    glyph: '▶',
    emoji: '🎬',
    accent: colors.urgent,
    secondary: colors.warning,
  },
  {
    match: ['spotify', 'music'],
    glyph: '♫',
    emoji: '🎵',
    accent: colors.positive,
    secondary: colors.primary,
  },
  {
    match: ['chatgpt', 'ai', 'productivity'],
    glyph: '✳',
    emoji: '⚡',
    accent: colors.primary,
    secondary: colors.positive,
  },
  {
    match: ['icloud', 'google drive', 'cloud'],
    glyph: '☁',
    emoji: '✨',
    accent: colors.violet,
    secondary: colors.primary,
  },
  {
    match: ['telecom', 'airtel', 'jio', 'mobile +'],
    glyph: '⌁',
    emoji: '📡',
    accent: colors.warning,
    secondary: colors.positive,
  },
  {
    match: ['perks', 'savings'],
    glyph: '✦',
    emoji: '🎁',
    accent: colors.positive,
    secondary: colors.primary,
  },
  {
    match: ['student', 'bundle', 'deal'],
    glyph: '✦',
    emoji: '🎁',
    accent: colors.primary,
    secondary: colors.positive,
  },
  {
    match: ['notion'],
    glyph: 'N',
    emoji: '🗒️',
    accent: colors.text,
    secondary: colors.muted,
  },
  {
    match: ['canva', 'design'],
    glyph: 'C',
    emoji: '🎨',
    accent: colors.violet,
    secondary: colors.primary,
  },
];

const semanticFallbacks = {
  '#EF4444': colors.urgent,
  '#F87171': colors.urgent,
  '#10B981': colors.positive,
  '#34D399': colors.positive,
  '#F59E0B': colors.warning,
};

export function getAppVisual(name, category, icon, iconColor) {
  const search = `${name || ''} ${category || ''}`.toLowerCase();
  const visual = visualEntries.find((entry) =>
    entry.match.some((term) => search.includes(term)),
  );

  return {
    glyph: visual?.glyph || icon || '✦',
    emoji: visual?.emoji || '✨',
    accent: visual?.accent || semanticFallbacks[iconColor] || colors.primary,
    secondary: visual?.secondary || colors.violet,
    cardSurface: colors.surface,
    border: colors.border,
    iconSurface: colors.surfaceRaised,
  };
}
