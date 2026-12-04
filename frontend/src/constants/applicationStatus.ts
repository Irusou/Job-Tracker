export const statusConfig = {
  APPLIED: { label: "Applied", colorPalette: "blue", chartColor: "blue.600" },
  WAITFORREPLY: {
    label: "Waiting for Reply",
    colorPalette: "orange",
    chartColor: "orange.700",
  },
  INTERVIEWING: {
    label: "Interviewing",
    colorPalette: "purple",
    chartColor: "purple.600",
  },
  ACCEPTED: {
    label: "Accepted",
    colorPalette: "green",
    chartColor: "green.700",
  },
  REJECTED: { label: "Rejected", colorPalette: "red", chartColor: "red.600" },
  NOANSWER: {
    label: "No Answer",
    colorPalette: "gray",
    chartColor: "gray.500",
  },
  GHOSTED: { label: "Ghosted", colorPalette: "cyan", chartColor: "cyan.800" },
} as const;
