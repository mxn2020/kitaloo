import { Link } from "kitaloo/link";

export default function Example() {
  return (
    <p style={{ margin: 0 }}>
      Read the <Link href="#terms">terms</Link> before you order, or{" "}
      <Link href="#ask" kind="quiet">
        ask us
      </Link>
      .
    </p>
  );
}
