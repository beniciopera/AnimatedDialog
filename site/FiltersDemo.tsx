import { useId, useState } from "react";
import type { CSSProperties } from "react";
import { ListFilterIcon } from "lucide-react";
import { AnimatedButton, AnimatedDialog } from "../src/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

const statuses = ["Open", "In progress", "Closed"];
const dialogStyle = {
  "--animated-dialog-width": "22rem",
  "--animated-dialog-header-padding": "1.25rem 1.25rem 0",
  "--animated-dialog-body-padding": "0 1.25rem 1.25rem",
  "--animated-dialog-section-gap": "1rem",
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
          onSubmit={(event) => {
            event.preventDefault();
            setApplied(draft);
            onOpenChange(false);
          }}
        >
          <FieldGroup className="gap-5">
            <FieldSet className="m-0 min-w-0 border-0 p-0">
              <FieldLegend variant="label">Status</FieldLegend>
              <FieldGroup className="gap-3">
                {statuses.map((status, index) => {
                  const id = `${dialog}-status-${index}`;
                  return (
                    <Field key={status} orientation="horizontal">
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
                      <FieldLabel
                        id={id + "-label"}
                        htmlFor={id}
                        className="cursor-pointer"
                      >
                        {status}
                      </FieldLabel>
                    </Field>
                  );
                })}
              </FieldGroup>
            </FieldSet>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                disabled={draft.length === 0}
                onClick={() => setDraft([])}
              >
                Reset
              </Button>
              <Button type="submit">Apply filters</Button>
            </div>
          </FieldGroup>
        </form>
      </AnimatedDialog>
    </>
  );
}
