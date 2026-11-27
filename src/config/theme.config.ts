export const siteTheme = {
  card: {
    baseStyle: "editorial",
    borderRadius: "rounded-lg",
    borderWidth: "border",
    borderColor: "border-navy-200/80",
    shadow: "shadow-none hover:border-navy-300",
    transition: "transition-colors duration-200 ease-out",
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
    headingFont: "font-serif",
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
