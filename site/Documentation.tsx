import { lazy, Suspense, useId, useState } from "react";
import { ChevronDown, CodeXml, Expand } from "lucide-react";
import { AnimatedButton, AnimatedDialog } from "../src/react";
import { Code, CopyButton, Install } from "./Code";
import { demos, snippet, type Example } from "./snippets";
import { Reference } from "./Reference";
import { AdvancedDemo } from "./AdvancedDemo";
import advancedStyles from "./advanced-dialog.css?raw";
import { Field, FieldLabel } from "./components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";

const FiltersDemo = lazy(() => import("./FiltersDemo"));
const animationOptions = [
  { label: "true", value: "true" },
  { label: "false", value: "false" },
];

export function Demo({
  mode,
}: {
  mode: "hero" | Exclude<Example, "anchored" | "advanced">;
}) {
  const trigger = useId();
  const dialog = useId();
  const animationId = useId();
  const [open, onOpenChange] = useState(false);
  const [animated, setAnimated] = useState(true);
  const state = { open, onOpenChange };
  const hero = mode === "hero";
  const custom = mode === "custom";
  const simple = mode === "simple";
  const info = demos[hero ? "centered" : mode];
  const link = location.origin + location.pathname;
  return (
    <>
      {simple ? (
        <>
          <Field orientation="horizontal" className="simple-dialog-controls w-auto">
            <FieldLabel htmlFor={animationId}>animated</FieldLabel>
            <Select
              items={animationOptions}
              value={String(animated)}
              onValueChange={(value) => setAnimated(value === "true")}
            >
              <SelectTrigger id={animationId} style={{ width: "5rem" }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {animationOptions.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <button
            className="action"
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpenChange(true)}
          >
            {info.label}
          </button>
        </>
      ) : (
        <AnimatedButton id={trigger} dialogId={dialog} {...state}>
          <button className={hero ? "launch" : "action"}>
            {hero && <Expand size={17} />}
            {info.label}
          </button>
        </AnimatedButton>
      )}
      <AnimatedDialog
        id={simple ? undefined : dialog}
        triggerId={simple ? undefined : trigger}
        {...state}
        title={hero ? "Share AnimatedDialog" : info.title}
        animated={!simple || animated}
        highPerformance={mode === "high-performance"}
        dismissableMask={!simple}
        className={custom ? "art" : undefined}
        content={
          custom
            ? ({ close }) => (
                <>
                  <img
                    src="/valley.jpg"
                    alt="Blue mountain ranges"
                    width={2172}
                    height={724}
                    loading="lazy"
                  />
                  <div>
                    <h2>{info.title}</h2>
                    <p>{info.body}</p>
                    <button className="action" onClick={close}>
                      Done
                    </button>
                  </div>
                </>
              )
            : undefined
        }
      >
        {hero ? (
          <>
            <p>
              Share a link to the{" "}
              {location.pathname.startsWith("/vue") ? "Vue" : "React"}{" "}
              documentation.
            </p>
            <div className="share">
              <input
                aria-label="Documentation link"
                value={link}
                readOnly
                onFocus={(e) => e.target.select()}
              />
              <CopyButton value={link} link />
            </div>
          </>
        ) : (
          <p>{info.body}</p>
        )}
      </AnimatedDialog>
    </>
  );
}

export const examples = [
  [
    "centered",
    "Centered",
    "Open a dialog in the middle of the viewport. Press Escape or click the backdrop to close it.",
  ],
  [
    "high-performance",
    "High performance",
    "Keep the fade and movement while disabling blur on the dialog, animated button, and backdrop.",
  ],
  [
    "anchored",
    "Anchored",
    "The Filters button expands to the left when space allows. Use the checkboxes to filter by status.",
  ],
  [
    "custom",
    "Custom content",
    "Replace the entire panel and wire up your own close button. Use your own image in place of /valley.jpg.",
  ],
  [
    "simple",
    "Simple dialog",
    "Open the dialog with a regular button and choose between a fade and an instant transition.",
  ],
  [
    "advanced",
    "Advanced dialog",
    "Wrap a card in a native button inside AnimatedButton. The entire card expands into a dialog with more details.",
  ],
] as const;

function ExamplePreview({ mode, vue }: { mode: Example; vue: boolean }) {
  return (
    <div className="example">
      <div className="preview">
        {mode === "anchored" ? (
          <Suspense fallback={null}>
            <FiltersDemo />
          </Suspense>
        ) : mode === "advanced" ? (
          <AdvancedDemo />
        ) : (
          <Demo mode={mode} />
        )}
      </div>
      <details>
        <summary>
          <CodeXml size={17} /> View code <ChevronDown size={16} />
        </summary>
        <Code language={vue ? "vue" : "tsx"} source={snippet(vue, mode)} />
        {mode === "advanced" && (
          <>
            <div className="example-code-label">advanced-dialog.css</div>
            <Code language="css" source={advancedStyles.trimEnd()} />
          </>
        )}
      </details>
    </div>
  );
}

export function Documentation({ vue }: { vue: boolean }) {
  const language = vue ? "vue" : "tsx";
  return (
    <>
      <Install vue={vue} />
      <section id="usage" tabIndex={-1}>
        <h2>Usage</h2>
        <p>
          Import the components and stylesheet. Connect the button and dialog
          with a pair of unique IDs and share{" "}
          {vue ? (
            <code>v-model:open</code>
          ) : (
            <>
              <code>open</code> and <code>onOpenChange</code>
            </>
          )}{" "}
          between them.
        </p>
        <Code source={snippet(vue, "centered")} language={language} />
        <p>
          Use a single button inside <code>AnimatedButton</code>. If you use a
          custom component, forward its attributes and click events to the
          native button.
        </p>
        <h3>Simple dialog</h3>
        <p>
          Set <code>open</code> from a regular button. Use <code>animated</code>{" "}
          to choose between a fade and an instant transition.
        </p>
        <ExamplePreview mode="simple" vue={vue} />
        <h3>Advanced dialog</h3>
        <p>
          Place a card inside the native button passed to <code>AnimatedButton</code>.
          Its entire surface will expand into the connected dialog.
        </p>
        <ExamplePreview mode="advanced" vue={vue} />
      </section>
      <Reference vue={vue} />
    </>
  );
}

export function Examples({ vue }: { vue: boolean }) {
  return examples.map(([mode, heading, intro]) => (
    <section key={mode} id={mode} tabIndex={-1}>
      <h2>{heading}</h2>
      <p>{intro}</p>
      <ExamplePreview mode={mode} vue={vue} />
    </section>
  ));
}
