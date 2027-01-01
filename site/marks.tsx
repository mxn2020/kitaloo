import { drawIcon } from "kitaloo/icon";

export const IconGlobe = drawIcon(
  <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 2.500 3.800 5.500 3.800 9s-.8 6.500-3.800 9c-3-2.500-3.800-5.500-3.800-9S9 5.500 12 3" />,
);
export const IconHalf = drawIcon(
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18" />
    <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
  </>,
);
/** A K still hanging on its runner, as in a model kit. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 30 26" aria-hidden="true">
      <path
        d="M2 0v26M2 6h7M2 20h7"
        stroke="currentColor"
        strokeWidth="2.500"
        opacity=".45"
        fill="none"
      />
      <path className="mark-k" d="M9 2h6v8l7-8h7l-8.500 10.500L29.500 24H22l-7-9v9H9z" />
    </svg>
  );
}
