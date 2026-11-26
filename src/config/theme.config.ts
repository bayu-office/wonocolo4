export const siteTheme = {
  card: {
    baseStyle: "nestoria",
    borderRadius: "rounded-2xl",
    borderWidth: "border",
    borderColor: "border-navy-100",
    shadow: "shadow-[0_1px_3px_rgba(10,27,42,0.06)] hover:shadow-[0_8px_24px_rgba(10,27,42,0.10)]",
    transition: "transition-all duration-300 ease-out",
  },
  layout: {
    containerMaxWidth: "max-w-7xl",
    sectionPaddingY: "py-16 md:py-24",
    sectionGap: "space-y-24",
  },
  motion: {
    easing: [0.16, 1, 0.3, 1] as const,
    durationSlow: 0.7,
    durationMedium: 0.5,
    durationFast: 0.25,
    staggerDelay: 0.08,
  },
  typography: {
    headingFont: "font-sans",
    bodyFont: "font-sans",
  },
} as const;

export const navyScale = {
  "50": "#EDF3F8",
  "100": "#D7E4EE",
  "200": "#B7CBDD",
  "300": "#8FB0C9",
  "400": "#5F8FAE",
  "500": "#2C7DA0",
  "600": "#24618B",
  "700": "#1B4E73",
  "800": "#16405F",
  "900": "#12314A",
  "950": "#0A1B2A",
} as const;
