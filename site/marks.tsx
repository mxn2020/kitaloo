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
