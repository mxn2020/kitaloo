import "./board.css";
import type { Tool } from "./tools";

/** The board with a tool on it. When it is lent out only the painted outline is left. */
export function Board({ tools }: { tools: readonly Tool[] }) {
  return (
    <div className="board" aria-hidden="true">
      {tools.map((one) => (
        <svg key={one.id} viewBox="-6 -10 112 116" data-free={one.isFree || undefined}>
          <path d={one.shape} fillRule="evenodd" />
          <circle cx="50" cy="-3" r="3" />
        </svg>
      ))}
    </div>
  );
}
