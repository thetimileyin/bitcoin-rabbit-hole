import type { FigureId } from "@/content/types";
import { predictions } from "@/content/predictions";
import { FigureFrame } from "./Frame";
import { Predict } from "./Predict";
import { FIGURES, INK_FIGURES, INTERACTIVE_FIGURES, PHOTO_FIGURES } from "./index";

/** One figure, framed, with its guess-first question when it has one. Used for heroes and body figures alike. */
export function Figure({ id, caption, cell }: { id: FigureId; caption: string; cell?: boolean }) {
  const F = FIGURES[id];
  const prediction = predictions[id];
  return (
    <FigureFrame cell={cell} id={`fig-${id}`} caption={caption} tone={INK_FIGURES.has(id) ? "ink" : "plain"} label={id === "live-network" ? "Live" : INTERACTIVE_FIGURES.has(id) ? "Try it" : PHOTO_FIGURES.has(id) ? "Photo" : "Fig."}>
      {prediction ? (
        <Predict prediction={prediction}>
          <F />
        </Predict>
      ) : (
        <F />
      )}
    </FigureFrame>
  );
}
