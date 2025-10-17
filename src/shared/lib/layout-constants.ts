/**
 * Standardized layout constants for consistent spacing and widths
 * Use these constants throughout the application for consistent design
 */

// Page Container Classes
export const PAGE_CONTAINER = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
export const PAGE_CONTENT_PADDING = "py-6";
export const PAGE_HEADER_PADDING = "py-3";

// Card Spacing
export const CARD_SPACING = "space-y-6";
export const CARD_GRID_GAP = "gap-6";
export const CARD_PADDING = "p-6";

// Component Spacing
export const SECTION_SPACING = "space-y-8";
export const FORM_SPACING = "space-y-4";
export const BUTTON_SPACING = "gap-2";

// Container Widths
export const CONTAINER_WIDTHS = {
  xs: "max-w-xs",
  sm: "max-w-sm", 
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  full: "max-w-full"
} as const;

// Standardized Layout Classes
export const LAYOUT_CLASSES = {
  page: `${PAGE_CONTAINER} ${PAGE_CONTENT_PADDING}`,
  pageHeader: `${PAGE_CONTAINER} ${PAGE_HEADER_PADDING}`,
  cardGrid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${CARD_GRID_GAP}`,
  cardGridWide: `grid grid-cols-1 lg:grid-cols-2 ${CARD_GRID_GAP}`,
  section: SECTION_SPACING,
  form: FORM_SPACING,
  card: CARD_PADDING
} as const;