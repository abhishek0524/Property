export const KEYSTONE_SPACING = {
  gutterXs: "4px",
  gutterSm: "8px",
  gutterMd: "16px",
  gutterLg: "24px",
  gutterXl: "32px",
  section: "48px",
  pageMargin: "24px",
} as const;

export const KEYSTONE_SHAPES = {
  sm: "6px",
  default: "10px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  full: "9999px",
} as const;

export const KEYSTONE_MOTION = {
  stateChange: "120ms ease-out",
  surfaceEnter: "240ms cubic-bezier(0.2, 0, 0, 1)",
  surfaceExit: "160ms cubic-bezier(0.3, 0, 1, 1)",
} as const;
