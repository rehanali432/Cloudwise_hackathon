import {
  Activity,
  BookOpenCheck,
  Compass,
  FolderKanban,
  GitCompareArrows,
  Home,
  IndianRupee,
  LayoutDashboard,
  Network,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";

const NAV_ICON_MAP = {
  Home,
  LayoutDashboard,
  SlidersHorizontal,
  Compass,
  IndianRupee,
  Activity,
  FolderKanban,
  GitCompareArrows,
  BookOpenCheck,
  Network,
  Settings2,
};

/**
 * Resolves a navigation icon identifier to its corresponding Lucide icon component.
 */
export function NavIcon({ name, className = "h-4 w-4" }) {
  const Icon = NAV_ICON_MAP[name] || Compass;
  return <Icon className={className} aria-hidden="true" />;
}
