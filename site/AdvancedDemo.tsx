import { useId, useState } from "react";
import { AnimatedButton, AnimatedDialog } from "../src/react";
import "./advanced-dialog.css";

const title = "Mountain escape";
const subtitle = "3 days · 2 nights";
// Replace this path with your own image.
const image = "/valley.jpg";

export function AdvancedDemo() {
  const trigger = useId();
  const dialog = useId();
  const [open, setOpen] = useState(false);
  const state = { open, onOpenChange: setOpen };

  return (
    <>
      <AnimatedButton id={trigger} dialogId={dialog} {...state}>
        <button type="button" className="advanced-card">
          <span className="advanced-card-content">
            <img className="advanced-image" src={image} alt="" />
            <span className="advanced-card-caption">
              <span>
                <span className="advanced-title">{title}</span>
                <span className="advanced-meta">{subtitle}</span>
              </span>
              <svg
                className="advanced-open-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </span>
          </span>
        </button>
      </AnimatedButton>

      <AnimatedDialog
        id={dialog}
        triggerId={trigger}
        {...state}
        aria-label={title}
        className="advanced-dialog"
        dismissableMask
        content={({ close }) => (
          <>
            <img className="advanced-image" src={image} alt="Blue mountain ranges" />
            <div className="advanced-dialog-content">
              <div className="advanced-heading">
                <div>
                  <h2 className="advanced-title">{title}</h2>
                  <p className="advanced-meta">{subtitle}</p>
                </div>
                <button type="button" className="advanced-close" aria-label="Close dialog" onClick={close}>×</button>
              </div>
              <p className="advanced-description">
                A quiet weekend away, with scenic hikes, mountain views and time to unwind.
              </p>
              <dl className="advanced-itinerary">
                <div><dt>Day 1</dt><dd>Arrive at the cabin</dd></div>
                <div><dt>Day 2</dt><dd>Hike to the viewpoint</dd></div>
                <div><dt>Day 3</dt><dd>Sunrise and return</dd></div>
              </dl>
            </div>
          </>
        )}
      />
    </>
  );
}
