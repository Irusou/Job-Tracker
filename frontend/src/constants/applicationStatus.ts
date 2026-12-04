import type { Application } from "@/types/Application";

export const statusConfig: Record<
  Application["status"],
  {
    label: string;
    colorPalette: string;
  }
> = {
  APPLIED: { label: "Applied", colorPalette: "teal" },
  WAITFORREPLY: { label: "Waiting for Reply", colorPalette: "orange" }, // darker than yellow, still "pending"
  INTERVIEWING: { label: "Interviewing", colorPalette: "purple" },
  ACCEPTED: { label: "Accepted", colorPalette: "green" },
  REJECTED: { label: "Rejected", colorPalette: "red" },
  NOANSWER: { label: "No Answer", colorPalette: "gray" },
  GHOSTED: { label: "Ghosted", colorPalette: "pink" },
};
