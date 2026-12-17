import { useId, useState } from "react";
import type { CSSProperties } from "react";
import { ListFilterIcon } from "lucide-react";
import { AnimatedButton, AnimatedDialog } from "../src/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";

const statuses = ["Open", "In progress", "Closed"];
const dialogStyle = {
  "--animated-dialog-width": "20rem",
  "--animated-dialog-header-padding": "1.25rem 1.25rem 0",
  "--animated-dialog-body-padding": "0 1.25rem 1.25rem",
  "--animated-dialog-section-gap": "0.75rem",
} as CSSProperties;

export default function FiltersDemo() {
  const trigger = useId();
  const dialog = useId();
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[]>([]);
  const count = applied.length;

  function onOpenChange(next: boolean) {
    if (next) {
      setDraft(applied);
    }
    setOpen(next);
  }

  return (
    <>
      <AnimatedButton
        id={trigger}
        dialogId={dialog}
        open={open}
        onOpenChange={onOpenChange}
      >
        <Button>
          <ListFilterIcon data-icon="inline-start" />
          Filters{count > 0 && <span className="tabular-nums">({count})</span>}
        </Button>
      </AnimatedButton>
      <AnimatedDialog
        id={dialog}
        triggerId={trigger}
        open={open}
        onOpenChange={onOpenChange}
        title="Filters"
        position="anchored"
        preferredDirection="left"
        dismissableMask
        style={dialogStyle}
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setApplied(draft);
            onOpenChange(false);
          }}
        >
          <FieldSet className="m-0 min-w-0 border-0 p-0">
            <FieldLegend variant="label" className="px-0">
              Status
            </FieldLegend>
            <div className="grid gap-2">
              {statuses.map((status, index) => {
                const id = `${dialog}-status-${index}`;
                return (
                  <label
                    key={status}
                    htmlFor={id}
                    className="flex min-h-11 cursor-pointer items-center justify-between gap-2.5 rounded-lg bg-secondary/60 px-3 text-sm font-medium transition-colors select-none hover:bg-muted has-[[aria-checked=true]]:border-primary/30 has-[[aria-checked=true]]:bg-primary/10"
                  >
                    <span id={id + "-label"}>{status}</span>
                    <Checkbox
                      id={id}
                      aria-labelledby={id + "-label"}
                      checked={draft.includes(status)}
                      onCheckedChange={(checked) =>
                        setDraft((current) =>
                          checked
                            ? [...current, status]
                            : current.filter((value) => value !== status),
                        )
                      }
                    />
                  </label>
                );
              })}
            </div>
          </FieldSet>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="ghost"
              disabled={draft.length === 0}
              onClick={() => setDraft([])}
            >
              Reset
            </Button>
            <Button type="submit">Apply</Button>
          </div>
        </form>
      </AnimatedDialog>
    </>
  );
}
