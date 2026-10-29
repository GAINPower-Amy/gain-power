import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Sentinel values — Select only handles strings.
const NEW_SERIES = "__new_series__";
const NO_SERIES = "__no_series__";

/**
 * Series (program) picker for events.
 * Lists every series already used by an existing event and lets the editor
 * type a brand new one. The chosen name is passed back as a plain string.
 */
export default function ProgramSelect({ value = "", onChange, label = "Program / Series", helper }) {
  const [programs, setPrograms] = useState([]);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { items } = await base44.entities.Event.list({ distinct: "program" });
        if (cancelled) return;
        setPrograms(
          (items || [])
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b))
        );
      } catch {
        if (!cancelled) setPrograms([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep a series that is already on this event selectable even if the
  // distinct list hasn't loaded yet (or the event is its only member).
  const options = value && !programs.includes(value) ? [value, ...programs] : programs;

  const handleSelect = (next) => {
    if (next === NEW_SERIES) {
      setCreating(true);
      setNewName("");
      onChange("");
      return;
    }
    setCreating(false);
    onChange(next === NO_SERIES ? "" : next);
  };

  return (
    <div>
      <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">{label}</Label>
      <Select value={creating ? NEW_SERIES : value || NO_SERIES} onValueChange={handleSelect}>
        <SelectTrigger className="mt-1 bg-white text-black">
          <SelectValue placeholder="No series" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_SERIES}>No series</SelectItem>
          {options.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
          <SelectItem value={NEW_SERIES}>+ Create a new series…</SelectItem>
        </SelectContent>
      </Select>

      {creating && (
        <Input
          autoFocus
          value={newName}
          onChange={(e) => {
            setNewName(e.target.value);
            onChange(e.target.value);
          }}
          placeholder="New series name, e.g. RootsCamp"
          className="mt-2 bg-white text-black"
        />
      )}

      <p className="text-xs text-black/50 mt-1">
        {helper || "Optional. Events with the same series name are collected on one page."}
      </p>
    </div>
  );
}