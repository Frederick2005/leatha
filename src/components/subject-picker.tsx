import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  SUBJECT_GROUPS,
  SUBJECT_LEVEL_LABEL,
  SUBJECT_LEVEL_SHORT,
  normalizeSubject,
  subjectsForLevel,
  type SubjectLevel,
} from "@/lib/uganda-subjects";

type LevelFilter = SubjectLevel | "all";

const FILTERS: { value: LevelFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "primary", label: SUBJECT_LEVEL_LABEL.primary },
  { value: "o_level", label: SUBJECT_LEVEL_LABEL.o_level },
  { value: "a_level", label: SUBJECT_LEVEL_LABEL.a_level },
];

/**
 * Multi-select subject autocomplete over the Uganda subjects directory.
 * Values are canonical subject names. Older values that are not in the
 * directory stay selectable chips so nothing is silently dropped.
 */
export function SubjectPicker({
  value,
  onChange,
  initialLevel = "all",
  max = 15,
  placeholder = "Search subjects",
  id,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  initialLevel?: LevelFilter;
  max?: number;
  placeholder?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<LevelFilter>(initialLevel);

  const selected = useMemo(() => new Set(value.map(normalizeSubject)), [value]);

  const grouped = useMemo(() => {
    const pool = subjectsForLevel(level);
    return SUBJECT_GROUPS.map((g) => ({
      group: g,
      items: pool.filter((s) => s.group === g),
    })).filter((g) => g.items.length > 0);
  }, [level]);

  const toggle = (name: string) => {
    if (selected.has(name)) onChange(value.filter((v) => normalizeSubject(v) !== name));
    else if (value.length < max) onChange([...value, name]);
  };

  const atMax = value.length >= max;

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          >
            <span className="text-muted-foreground">
              {value.length ? `${value.length} selected. Add more` : placeholder}
            </span>
            <ChevronsUpDown className="h-4 w-4 opacity-50" aria-hidden />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] min-w-72 p-0" align="start">
          <div
            role="group"
            aria-label="Filter by level"
            className="flex gap-1 border-b border-border p-2"
          >
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={level === f.value}
                onClick={() => setLevel(f.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  level === f.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <Command>
            <CommandInput placeholder="Type a subject, e.g. Physics" />
            <CommandList>
              <CommandEmpty>No subject matches that. Try another spelling or level.</CommandEmpty>
              {grouped.map(({ group, items }) => (
                <CommandGroup key={group} heading={group}>
                  {items.map((s) => {
                    const on = selected.has(s.name);
                    return (
                      <CommandItem
                        key={s.name}
                        value={s.name}
                        keywords={s.aliases}
                        disabled={!on && atMax}
                        onSelect={() => toggle(s.name)}
                      >
                        <Check
                          className={cn("mr-2 h-4 w-4", on ? "opacity-100" : "opacity-0")}
                          aria-hidden
                        />
                        <span className="flex-1">{s.name}</span>
                        <span className="text-[11px] text-muted-foreground">
                          {s.levels.map((l) => SUBJECT_LEVEL_SHORT[l]).join(" · ")}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
          {atMax && (
            <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
              You can choose up to {max} subjects. Remove one to add another.
            </p>
          )}
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Selected subjects">
          {value.map((v) => (
            <li key={v}>
              <Badge variant="secondary" className="gap-1 pr-1">
                {v}
                <button
                  type="button"
                  onClick={() => onChange(value.filter((x) => x !== v))}
                  aria-label={`Remove ${v}`}
                  className="rounded-full p-0.5 hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="h-3 w-3" aria-hidden />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
