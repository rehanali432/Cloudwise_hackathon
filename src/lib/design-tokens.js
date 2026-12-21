/**
 * Canonical CloudWise design tokens for UI surfaces, typography, and charts.
 */
export const CLOUDWISE_COLORS = {
  brand: {
    deepNavy: "#0B1020",
    secondaryNavy: "#111A2E",
    electricBlue: "#4F8CFF",
    electricBlueAction: "#2563EB",
    cyan: "#22D3EE",
  },
  surface: {
    canvas: "#F6F8FC",
    card: "#FFFFFF",
    muted: "#F1F5F9",
    border: "#E2E8F0",
    borderStrong: "#CBD5E1",
  },
  text: {
    primary: "#111827",
    secondary: "#64748B",
    muted: "#94A3B8",
    onDark: "#F8FAFC",
    onDarkMuted: "#94A3B8",
  },
  semantic: {
    success: "#059669",
    successBg: "#ECFDF5",
    successBorder: "#A7F3D0",
    warning: "#D97706",
    warningBg: "#FFFBEB",
    warningBorder: "#FDE68A",
    error: "#DC2626",
    errorBg: "#FEF2F2",
    errorBorder: "#FECACA",
  },
};

export const COLOR_PALETTE_SWATCHES = [
  {
    name: "Deep Navy",
    hex: "#0B1020",
    token: "--cw-navy-deep",
    usage: "Primary navigation rail, dark headers, high-contrast surfaces",
    darkText: false,
  },
  {
    name: "Secondary Navy",
    hex: "#111A2E",
    token: "--cw-navy-secondary",
    usage: "Elevated dark panels, active nav containers, dark badges",
    darkText: false,
  },
  {
    name: "Electric Blue",
    hex: "#4F8CFF",
    token: "--cw-blue-electric",
    usage: "Brand accent, focus rings, active indicators, chart primary",
    darkText: false,
  },
  {
    name: "Cyan Accent",
    hex: "#22D3EE",
    token: "--cw-cyan",
    usage: "Telemetry accents, secondary chart series, dark-surface icons",
    darkText: true,
  },
  {
    name: "Canvas Light",
    hex: "#F6F8FC",
    token: "--cw-canvas",
    usage: "Primary application background canvas",
    darkText: true,
  },
  {
    name: "Surface White",
    hex: "#FFFFFF",
    token: "--cw-surface",
    usage: "Cards, form surfaces, data panels, dialogs",
    darkText: true,
  },
  {
    name: "Main Text",
    hex: "#111827",
    token: "--cw-text-primary",
    usage: "Headings, metric figures, primary copy",
    darkText: false,
  },
  {
    name: "Secondary Text",
    hex: "#64748B",
    token: "--cw-text-secondary",
    usage: "Captions, field explanations, supporting metadata",
    darkText: false,
  },
];
