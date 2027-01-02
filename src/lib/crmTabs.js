import {
  Building2,
  ClipboardList,
  Eye,
  KanbanSquare,
  LayoutDashboard,
  MousePointerClick,
  Users,
} from "lucide-react";

// People and Organizations are pinned first: they are the day-to-day CRM work.
export const CRM_TABS = [
  { key: "people", label: "People", icon: Users, pinned: true },
  { key: "orgs", label: "Organizations", icon: Building2, pinned: true },
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "pipeline", label: "Pipeline", icon: KanbanSquare },
  { key: "applications", label: "Applications", icon: ClipboardList },
  { key: "job_views", label: "Job Views", icon: Eye },
  { key: "apply_clicks", label: "Apply Clicks", icon: MousePointerClick },
];

// The sort options the People and Organizations tables already offered.
export const CRM_SORTS = [
  { key: "name", label: "Name A–Z" },
  { key: "engagement", label: "Engagement" },
  { key: "ltv", label: "Lifetime value" },
];

export const tabLabel = (key) => CRM_TABS.find((tab) => tab.key === key)?.label || key;