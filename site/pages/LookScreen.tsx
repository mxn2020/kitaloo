import { useEffect } from "react";
import { Kit } from "kitaloo/kit";
import { type LookName, looks } from "kitaloo/looks";
import { Toaster } from "kitaloo/toast";
import { loadFonts } from "../fonts";
import { Workshop } from "../show/Workshop";

/** The workshop on the whole window, in one look. */
export default function LookScreen({ name }: { name: string }) {
  const theme = looks[name as LookName] ?? looks.sprue;
  useEffect(() => {
    loadFonts(theme);
  }, [theme]);
  return (
    <Kit theme={theme}>
      <Workshop />
      <Toaster />
    </Kit>
  );
}
