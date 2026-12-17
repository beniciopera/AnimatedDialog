import type { PreferredDirection } from "../src/core/dialog.js";

export const directions: readonly PreferredDirection[] = [
  "auto",
  "left",
  "right",
  "up",
  "down",
];

export const examples = [
  {
    id: "centered",
    name: "Centered",
    description: "Morphs from the button to the middle of the viewport.",
    content:
      "The button and the panel crossfade as the dialog moves between their bounds. dfLASF dslf sdfl sdfl sdflsdflsdflsdflsdflsdflsdflsdlf f sdlf dsfl dsfls dflsd lsd flsd flsdf sldf sldf sld flsdf sldf lsdf ",
  },
  {
    id: "anchored",
    name: "Anchored",
    description: "Expands in place and adapts to the available room.",
    content:
      "Resize the viewport or choose a preferred direction to see how the panel fits around the trigger.",
  },
  {
    id: "custom",
    name: "Custom trigger",
    description: "Uses a regular button as the origin of the animation.",
    content:
      "The trigger and the dialog share controlled state. The dialog measures the trigger by its ID.",
  },
  {
    id: "standalone",
    name: "Without a trigger",
    description: "A regular button opens the dialog by setting its open state.",
    content: "The dialog opens instantly at the center of the viewport.",
  },
] as const;

export type Example = (typeof examples)[number];
