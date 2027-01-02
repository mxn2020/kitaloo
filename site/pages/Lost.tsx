import { nearest, NotFound } from "kitaloo/not-found";
import { partList } from "../parts";
import { PAGES } from "../routes";
import { useFinder } from "../finder/open";

/** An address that leads nowhere: the parts and pages called nearly like it. */
export function Lost({ path }: { path: string }) {
  const { find } = useFinder();
  const last = path.split("/").filter(Boolean).at(-1) ?? "";
  const names = [...partList.map((one) => one.name), ...PAGES.map((one) => one.path.slice(1))];
  const near = nearest(last, names.filter(Boolean)).map((name) => {
    const part = partList.find((one) => one.name === name);
    return part
      ? { label: part.title, href: `/parts/${name}` }
      : { label: PAGES.find((one) => one.path === `/${name}`)?.title ?? name, href: `/${name}` };
  });
  return <NotFound near={near} onSearch={find} />;
}
