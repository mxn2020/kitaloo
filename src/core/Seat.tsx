import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";

/**
 * Around each choice of a group inside one field. Without it every choice would take the id of the field, and its name
 * too: a screen reader would read "How urgent is it?" three times and never the answers. It draws nothing.
 */
export const Seat = ({ children }: { children: ReactNode }) => (
  <Field.Item render={<span data-k="seat" style={{ display: "contents" }} />}>
    {children}
  </Field.Item>
);
