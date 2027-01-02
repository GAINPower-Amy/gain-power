import React, { useEffect, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();

  // Appearance is only known in the browser, so render the shell first.
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span className="inline-block w-9 h-9 opacity-0 pointer-events-none" aria-hidden="true" />;
  }

  const active = theme || "system";
  const activeLabel = OPTIONS.find((option) => option.value === active)?.label || "System";
  const TriggerIcon = active === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center justify-center text-black/70 hover:text-black dark:text-white/70 dark:hover:text-white"
          title={`Appearance: ${activeLabel}`}
          aria-label={`Appearance: ${activeLabel}`}
        >
          <TriggerIcon className="w-5 h-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            onSelect={() => setTheme(value)}
            className="gap-2 cursor-pointer"
          >
            <Icon className="w-4 h-4" />
            <span className="flex-1">{label}</span>
            {active === value && <Check className="w-3.5 h-3.5 text-[#144fd9] dark:text-[#8fb4ff]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}