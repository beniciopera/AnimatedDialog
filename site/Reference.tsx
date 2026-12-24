import { Code } from "./Code";

function Table({ headings, rows }: { headings: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {headings.map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => (
                <td key={index}>
                  {index === row.length - 1 ? cell : <code>{cell}</code>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const css = `.compact-dialog {
  --animated-dialog-width: 24rem;
  --animated-dialog-radius: 1rem;
  --animated-dialog-header-padding: 1.25rem 1.5rem 0;
  --animated-dialog-body-padding: 0 1.5rem 1.25rem;
}`;

const tokens = [
  [
    "Panel",
    "width, height, max-width, max-height, radius, border, surface, text, shadow",
  ],
  ["Padding", "header-padding, body-padding, footer-padding, panel-padding"],
  ["Spacing", "section-gap, header-gap, footer-display, footer-gap"],
  [
    "Sections",
    "header-background, body-background, footer-background, header-border, footer-border",
  ],
  ["Title", "title-font-size, title-font-weight"],
  [
    "Close button",
    "close-button-size, close-button-padding, close-button-radius, close-button-font-size, close-button-background, close-button-color",
  ],
  [
    "Button states",
    "close-button-hover-background, close-button-hover-color, close-button-active-background, close-button-active-color, close-button-focus-outline",
  ],
  ["Backdrop", "backdrop, backdrop-blur"],
];

export function Reference({ vue }: { vue: boolean }) {
  const props = ["Prop", "Type / default", "Description"];
  return (
    <>
      <section id="api" tabIndex={-1}>
        <h2>API Reference</h2>
        <p>
          Both components forward native HTML attributes. Use{" "}
          {vue ? (
            <code>v-model:open</code>
          ) : (
            <>
              <code>open</code> and <code>onOpenChange</code>
            </>
          )}{" "}
          to keep the trigger and the dialog in sync.
        </p>
        <h3>AnimatedButton</h3>
        <Table
          headings={props}
          rows={[
            ["id", "string · required", "Unique ID of the trigger button."],
            [
              vue ? "dialog-id" : "dialogId",
              "string · required",
              "ID of the controlled dialog. Used for aria-controls.",
            ],
            ["open", "boolean · required", "Current state of the dialog."],
            [
              vue ? "default slot" : "children",
              "button · required",
              "One button element. Prevent the default click action to cancel opening.",
            ],
          ]}
        />
        <p>
          You can also use a regular button and set the open state on click.
          To animate from that button, pass its ID to the dialog as{" "}
          <code>{vue ? "trigger-id" : "triggerId"}</code>.
        </p>
        <h3>AnimatedDialog</h3>
        <Table
          headings={props}
          rows={[
            ["id", "string", "Match the ID passed to AnimatedButton."],
            [
              vue ? "trigger-id" : "triggerId",
              "string",
              "ID of the element the dialog expands from. Omit it to use a fade when animations are enabled.",
            ],
            [
              "animated",
              "boolean · true",
              "Set to false to open and close immediately.",
            ],
            [
              vue ? "high-performance" : "highPerformance",
              "boolean · false",
              "Disable blur on the panel, the animated trigger, and the backdrop while keeping fades and movement.",
            ],
            [
              "open",
              "boolean · false",
              "Controls visibility. Takes precedence over visible when both are set.",
            ],
            [
              "visible",
              "boolean · false",
              "Alternative visibility binding for the dialog.",
            ],
            [
              "position",
              "centered",
              "Use centered for a modal in the viewport or anchored to stay near the trigger.",
            ],
            [
              vue ? "preferred-direction" : "preferredDirection",
              "auto",
              "Anchored only. Accepts auto, up, down, left or right. May change when space is limited.",
            ],
            [
              vue ? "close-on-escape" : "closeOnEscape",
              "boolean · true",
              "Request close when the user presses Escape.",
            ],
            [
              vue ? "dismissable-mask" : "dismissableMask",
              "boolean · false",
              "Request close on backdrop click.",
            ],
            [
              vue ? "show-header" : "showHeader",
              "boolean · true",
              "Display the header. Hidden standard labels remain available to screen readers.",
            ],
            [
              "closable",
              "boolean · true",
              "Include a close control in the standard header.",
            ],
            [
              vue ? "header" : "title",
              vue ? "string" : "ReactNode",
              "Title of the standard header.",
            ],
          ]}
        />
        <h3>Events</h3>
        <Table
          headings={[vue ? "Event" : "Callback", "Value", "When it runs"]}
          rows={[
            [
              vue ? "update:open" : "onOpenChange",
              "boolean",
              "Required on AnimatedButton. The button requests true. The dialog requests false when controlled with open.",
            ],
            [
              vue ? "update:visible" : "onVisibleChange",
              "boolean",
              "The dialog requests false when controlled with visible instead of open.",
            ],
          ]}
        />
        <p>
          Update the bound state when the dialog requests a change.{" "}
          {vue ? (
            <>
              Vue handles these events automatically with{" "}
              <code>v-model:open</code> or <code>v-model:visible</code>.
            </>
          ) : (
            <>Pass the state setter to the corresponding callback.</>
          )}
        </p>
        <h3>{vue ? "Slots" : "Content props"}</h3>
        <p>
          {vue
            ? "Scoped slots receive"
            : "Sections accept a React node or a render function that receives"}{" "}
          <code>{"{ close }"}</code>. Call <code>close()</code> from your own
          action to dismiss the dialog.
        </p>
        <Table
          headings={[
            vue ? "Slot" : "Prop",
            vue ? "Scope" : "Type",
            "Description",
          ]}
          rows={[
            [
              vue ? "default" : "children",
              vue ? "close" : "Section",
              "Main body when no body override is supplied.",
            ],
            ["body", vue ? "close" : "Section", "Replace the default body."],
            [
              "footer",
              vue ? "close" : "Section",
              "Keep actions below the scrollable body.",
            ],
            [
              "header",
              vue ? "close" : "Section",
              "Replace the entire header, including the close control.",
            ],
            [
              "content",
              vue ? "close" : "Section",
              "Replace the entire panel layout.",
            ],
            ...(vue
              ? [["title", "—", "Custom title. Overrides the header prop."]]
              : []),
            [
              "description",
              vue ? "—" : "ReactNode",
              "Supporting text for the standard title.",
            ],
            [
              "actions",
              vue ? "—" : "ReactNode",
              "Header actions next to the close control.",
            ],
            [
              vue ? "close" : "closeButton",
              vue ? "close" : "ReactElement",
              "One button to replace the standard close control.",
            ],
          ]}
        />
        <h3>Performance</h3>
        <p>
          AnimatedDialog prepares keyframes for each transition and plays them
          through the browser’s Web Animations API. React and Vue handle dialog
          state and content.
        </p>
        <h3>Accessibility</h3>
        <p>
          The native dialog uses the standard title and description as
          accessible labels. For a custom header or panel, provide{" "}
          <code>aria-label</code> or <code>aria-labelledby</code>. Use{" "}
          <code>aria-describedby</code> to reference extra context.
        </p>
        <p>
          Keep a keyboard-accessible way to close the dialog. Opening and
          closing are immediate when the visitor prefers reduced motion.
        </p>
      </section>
      <section id="customization" tabIndex={-1}>
        <h2>Customization</h2>
        <p>
          Apply{" "}
          <code>
            {vue ? 'class="compact-dialog"' : 'className="compact-dialog"'}
          </code>{" "}
          to <code>AnimatedDialog</code>. Set CSS custom properties on the
          dialog or an ancestor to change its appearance.
        </p>
        <Code language="css" source={css} />
        <h3>CSS variables</h3>
        <p>
          Prefix each name below with <code>--animated-dialog-</code>. Padding
          values accept CSS shorthand. Use <code>panel-padding</code> for a
          fully custom panel.
        </p>
        <Table headings={["Area", "Variable suffixes"]} rows={tokens} />
        <p>
          Enable <code>{vue ? "high-performance" : "highPerformance"}</code>{" "}
          on <code>AnimatedDialog</code> to skip transition blur and override any
          configured backdrop blur. The backdrop still fades using its configured
          color. To control backdrop blur independently, set{" "}
          <code>--animated-dialog-backdrop-blur</code>.
        </p>
        <p>
          The dialog fits inside the viewport. Its body scrolls when space runs
          out, keeping the header and footer in reach.
        </p>
      </section>
    </>
  );
}
