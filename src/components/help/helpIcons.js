import { User, Building2, Briefcase, MessageSquare, Award, Settings, Heart, BookOpen, Compass } from "lucide-react";

// Maps the string icon keys used in src/data/helpContent.js to lucide components.
export const HELP_ICONS = {
  user: User,
  building: Building2,
  briefcase: Briefcase,
  message: MessageSquare,
  award: Award,
  settings: Settings,
  heart: Heart,
  compass: Compass,
};

export const FallbackHelpIcon = BookOpen;

export function getHelpIcon(key) {
  return HELP_ICONS[key] || FallbackHelpIcon;
}