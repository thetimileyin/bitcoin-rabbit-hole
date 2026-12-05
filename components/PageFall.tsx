import { ViewTransition, type ReactNode } from "react";

/**
 * Every page enters and leaves the same way: the old page lifts away and the
 * new one rises from below, like falling one level deeper. Styles: globals.css (.fall).
 */
export function PageFall({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="fall" exit="fall" default="none">
      {children}
    </ViewTransition>
  );
}
