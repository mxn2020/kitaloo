import { BeforeAfter } from "kitaloo/before-after";

function Bike({ isOld }: { isOld?: boolean }) {
  const paint = isOld ? "#8a5a3c" : "#1f7a63";
  return (
    <svg
      viewBox="0 0 480 240"
      role="img"
      aria-label={isOld ? "A rusty frame without a seat" : "The same frame, painted"}
      style={{ background: isOld ? "#d8d2c6" : "#dcefe8" }}
    >
      <g fill="none" stroke={isOld ? "#6b6257" : "#22313a"} strokeWidth="7">
        <circle cx="130" cy="150" r="56" strokeDasharray={isOld ? "30 9" : undefined} />
        <circle cx="350" cy="150" r="56" />
      </g>
      <g fill="none" stroke={paint} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M130 150l60-86h118l42 86M190 64l46 86 72-86M130 150h106" />
        <path d="M308 64l-8-26h28" />
      </g>
      {!isOld && <path d="M168 50h44" stroke="#22313a" strokeWidth="12" strokeLinecap="round" />}
    </svg>
  );
}
export default function Example() {
  return <BeforeAfter before={<Bike isOld />} after={<Bike />} label="The frame, old and new" />;
}
