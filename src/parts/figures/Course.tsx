/** A small line of numbers. It repeats in a picture what the figure says, so it is not read aloud. */
export function Course({ values }: { values: readonly number[] }) {
  const all = values.filter(Number.isFinite);
  const least = Math.min(...all);
  const span = Math.max(...all) - least;
  const points = all.map((one, i) => {
    const x = (i / Math.max(1, all.length - 1)) * 100;
    // Always the same number is a line in the middle, not one at the bottom.
    const y = span ? 26 - ((one - least) / span) * 24 : 14;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg data-k="figure-course" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,28 ${points.join(" ")} 100,28`} />
      <polyline points={points.join(" ")} />
    </svg>
  );
}
