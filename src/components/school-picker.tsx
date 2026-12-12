import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Loader2, PenLine } from "lucide-react";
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
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface SchoolHit {
  id: string;
  name: string;
  district: string | null;
  level: string;
}

/**
 * School autocomplete over the Uganda school directory. The value is the
 * school name (profiles.school is text). Schools missing from the directory
 * can still be entered by name, and the list failing to load never blocks
 * the form.
 */
export function SchoolPicker({
  value,
  onChange,
  placeholder = "Search your school",
  id,
}: {
  value: string;
  onChange: (name: string) => void;
  placeholder?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [includePrimary, setIncludePrimary] = useState(false);
  const [hits, setHits] = useState<SchoolHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      setFailed(false);
      setLoading(false);
      return;
    }
    const mine = ++reqId.current;
    setLoading(true);
    const t = setTimeout(async () => {
      const { data, error } = await supabase.rpc("search_school_directory", {
        p_query: q,
        p_level: includePrimary ? "all" : "secondary",
        p_limit: 20,
      });
      if (mine !== reqId.current) return;
      setLoading(false);
      if (error) {
        setFailed(true);
        setHits([]);
      } else {
        setFailed(false);
        setHits((data ?? []) as SchoolHit[]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query, includePrimary]);

  const typed = query.trim();
  const exact = hits.some((h) => h.name.toLowerCase() === typed.toLowerCase());

  const pick = (name: string) => {
    onChange(name.slice(0, 120));
    setOpen(false);
    setQuery("");
  };

  return (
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
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || placeholder}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-72 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Type at least 2 letters of the school name"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {loading && (
              <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Searching schools
              </div>
            )}
            {!loading && typed.length < 2 && (
              <p className="px-3 py-3 text-sm text-muted-foreground">
                Start typing to search Uganda's schools.
              </p>
            )}
            {!loading && failed && (
              <p className="px-3 py-3 text-sm text-muted-foreground" role="status">
                The school list could not be loaded. You can still type your school's name below.
              </p>
            )}
            {!loading && typed.length >= 2 && !failed && hits.length === 0 && (
              <CommandEmpty>No school found with that name.</CommandEmpty>
            )}
            {hits.length > 0 && (
              <CommandGroup heading="Schools">
                {hits.map((h) => (
                  <CommandItem key={h.id} value={h.id} onSelect={() => pick(h.name)}>
                    <Check
                      className={cn("mr-2 h-4 w-4", value === h.name ? "opacity-100" : "opacity-0")}
                      aria-hidden
                    />
                    <span className="flex-1 truncate">{h.name}</span>
                    <span className="ml-2 shrink-0 text-[11px] text-muted-foreground">
                      {[h.district, h.level === "primary" ? "Primary" : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {typed.length >= 2 && !exact && !loading && (
              <CommandGroup heading="Not listed?">
                <CommandItem value="__custom__" onSelect={() => pick(typed)}>
                  <PenLine className="mr-2 h-4 w-4" aria-hidden />
                  Use "{typed}"
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
        <label className="flex items-center gap-2 border-t border-border px-3 py-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={includePrimary}
            onChange={(e) => setIncludePrimary(e.target.checked)}
          />
          Include primary schools
        </label>
      </PopoverContent>
    </Popover>
  );
}
