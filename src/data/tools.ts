export type ToolStatus = "active" | "live";

export type ToolStat = {
  value: string;
  label: string;
};

export type ToolEntry = {
  id: string;
  name: string;
  description: string;
  href: string;
  githubHref?: string;
  actionLabel: string;
  status: ToolStatus;
  statusLabel: string;
  tags: string[];
  screenshot: string;
  screenshotAlt: string;
  /** Real, verified numbers only. Shown on the flagship card. */
  stats?: ToolStat[];
  /** Short trailing line for the flagship card. */
  note?: string;
};

export const tools: ToolEntry[] = [
  {
    id: "geary",
    name: "Geary",
    description:
      "The student-managed handbook for BulSU. Guides on enrollment, academics, documents, scholarships and campus organizations, each citing its official source.",
    href: "https://geary.bulsu.tools",
    githubHref: "https://github.com/bulsutools/geary",
    actionLabel: "Open Geary",
    status: "active",
    statusLabel: "Active",
    tags: ["Guide", "Open source"],
    screenshot: "/geary-screenshot.png",
    screenshotAlt: "Geary handbook homepage with student guides for BulSU",
  },
  {
    id: "gwa-calculator",
    name: "GWA Calculator",
    description:
      "Compute your General Weighted Average and estimate eligibility for the Gold Gear Awards and Latin Honors. Runs entirely in the browser; grades are never uploaded.",
    href: "https://gwa-calculator.bulsu.tools",
    githubHref: "https://github.com/bulsutools/gwa-calculator",
    actionLabel: "Open calculator",
    status: "active",
    statusLabel: "Active",
    tags: ["Academics", "Open source"],
    screenshot: "/gwa-calculator-screenshot.png",
    screenshotAlt:
      "GWA Calculator grade entry form with computed average and honors estimate",
  },
  {
    id: "room-tba",
    name: "Room TBA",
    description:
      "Find a building, college or room on the BulSU Malolos Campus 1 + Campus 2 map. Forked from the UPLB campus map.",
    href: "https://room-tba.bulsu.tools",
    githubHref: "https://github.com/bulsutools/room-tba",
    actionLabel: "Open the map",
    status: "active",
    statusLabel: "Active",
    tags: ["Map", "Open source"],
    screenshot: "/room-tba-screenshot.png",
    screenshotAlt:
      "Room TBA map of the BulSU Malolos campuses with building search",
  },
  {
    id: "alab-gradesim",
    name: "ALAB GradeSim",
    description:
      "Browser extension and web app that reads grades from the ALAB SMS portal, computes your GWA, shows Latin honors standing, and plans remaining courses. Unofficial estimate; verify with the Registrar.",
    href: "https://gradesim.bulsu.tools",
    githubHref: "https://github.com/bulsutools/alab-gradesim",
    actionLabel: "Open GradeSim",
    status: "active",
    statusLabel: "Active",
    tags: ["Grades", "Open source"],
    screenshot: "/gradesim-screenshot.png",
    screenshotAlt:
      "ALAB GradeSim web app showing GWA and Latin honors standing",
  },
  {
    id: "schedule-tba",
    name: "Schedule TBA",
    description:
      "Section-based college schedule tracker: side-by-side daily grid, live friend availability, a common free-time finder, and a private GWA ledger.",
    href: "https://scheduletba.vercel.app",
    githubHref: "https://github.com/bulsutools/schedule-tba",
    actionLabel: "Open Schedule TBA",
    status: "active",
    statusLabel: "Active",
    tags: ["Schedule", "Open source"],
    screenshot: "/schedule-tba-screenshot.png",
    screenshotAlt:
      "Schedule TBA daily schedule grid with friend availability",
  },
];
