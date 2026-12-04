/**
 * Keystone Typography & Font Tokens
 * Separated font layer matching keystone_design_system.md
 */
export const FONT_FAMILIES = {
  display: '"Instrument Sans", sans-serif',
  headline: '"Instrument Sans", sans-serif',
  title: '"Instrument Sans", sans-serif',
  body: '"Alata", sans-serif',
  label: '"Instrument Sans", sans-serif',
  mono: '"Source Code Pro", monospace',
} as const;

export const FONT_SCALE = {
  displayLg: "font-display text-display-lg",
  displayLgMobile: "font-display text-display-lg-mobile",
  headlineLg: "font-headline text-headline-lg",
  headlineMd: "font-headline text-headline-md",
  headlineSm: "font-headline text-headline-sm",
  titleLg: "font-title text-title-lg",
  titleMd: "font-title text-title-md",
  bodyLg: "font-body text-body-lg",
  bodyMd: "font-body text-body-md",
  bodySm: "font-body text-body-sm",
  labelLg: "font-label text-label-lg",
  labelMd: "font-label text-label-md",
  labelSm: "font-label text-label-sm",
  monoMd: "font-mono text-mono-md tabular-nums",
} as const;

export const GOOGLE_FONTS_URLS = [
  "https://fonts.googleapis.com/css2?family=Alata&family=Instrument+Sans:wght@500;600;700&family=Source+Code+Pro:wght@600&display=swap",
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block",
] as const;
