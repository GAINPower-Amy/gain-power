import { List, Calendar } from "lucide-react";

export default function ViewModeToggle({ value, onChange }) {
  const button = (mode, Icon, label) => (
    <button
      type="button"
      onClick={() => onChange(mode)}
      aria-label={label}
      aria-pressed={value === mode}
      className={`p-2 rounded-lg transition-colors ${
        value === mode ? "bg-black text-white" : "text-black/40 hover:text-black"
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  return (
    <div className="flex gap-1 border border-black/10 rounded-xl p-1">
      {button("list", List, "List view")}
      {button("calendar", Calendar, "Calendar view")}
    </div>
  );
}