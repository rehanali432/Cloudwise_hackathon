/**
 * Application navigation structure shared across PublicShell, SidebarNav, and MobileNav.
 */
export const WORKSPACE_NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      {
        title: "Home",
        href: "/",
        icon: "Home",
        description: "Product overview and quick entry",
        phase: "P3",
      },
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: "LayoutDashboard",
        description: "Advisory workspace summary",
        phase: "P3",
      },
    ],
  },
  {
    label: "Advisory & Modeling",
    items: [
      {
        title: "Workload Analyzer",
        href: "/analyzer",
        icon: "SlidersHorizontal",
        description: "24-hour traffic and requirements",
        phase: "P4",
      },
      {
        title: "Recommendations",
        href: "/results",
        icon: "Compass",
        description: "Service and deployment decision",
        phase: "P5",
      },
      {
        title: "Cost Comparison",
        href: "/costs",
        icon: "IndianRupee",
        description: "Rate-card breakdown across models",
        phase: "P6",
      },
      {
        title: "Elasticity Simulator",
        href: "/simulator",
        icon: "Activity",
        description: "Hourly auto-scaling & SLA analysis",
        phase: "P7",
      },
    ],
  },
  {
    label: "Scenarios",
    items: [
      {
        title: "Saved Scenarios",
        href: "/scenarios",
        icon: "FolderKanban",
        description: "Persistent scenario repository",
        phase: "P9",
      },
      {
        title: "Compare Scenarios",
        href: "/compare",
        icon: "GitCompareArrows",
        description: "Side-by-side workload trade-offs",
        phase: "P9",
      },
    ],
  },
  {
    label: "Documentation",
    items: [
      {
        title: "How We Decide",
        href: "/how-we-decide",
        icon: "BookOpenCheck",
        description: "Explainable recommendation rules",
        phase: "P5",
      },
      {
        title: "Architecture",
        href: "/architecture",
        icon: "Network",
        description: "System layers and rate-card spec",
        phase: "P12",
      },
      {
        title: "About & Settings",
        href: "/about",
        icon: "Settings2",
        description: "Project details and system config",
        phase: "P12",
      },
    ],
  },
];

export const PUBLIC_NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Workload Analyzer", href: "/analyzer" },
  { label: "Cost Comparison", href: "/costs" },
  { label: "Elasticity Simulator", href: "/simulator" },
  { label: "How We Decide", href: "/how-we-decide" },
];
