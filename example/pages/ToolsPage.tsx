import { useEffect, useState } from "react";
import { Badge } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { EmptyState } from "kitaloo/empty-state";
import {
  FilterBar,
  type FilterKind,
  filterRows,
  readFilters,
  writeFilters,
} from "kitaloo/filter-bar";
import { Item, ItemList } from "kitaloo/item-list";
import { PageHead } from "kitaloo/page-head";
import { Sheet } from "kitaloo/sheet";
import { Page, Stack } from "kitaloo/stack";
import { Text } from "kitaloo/text";
import { toast } from "kitaloo/toast";
import { Board } from "../Board";
import { change, go, put, useShed } from "../state";
import { fetchTools, type Tool } from "../tools";
import { useWord, type Words } from "../words";

/** Fetches, and knows the three ways it can be: on its way, here, or failed. */
function useTools() {
  const [tools, setTools] = useState<readonly Tool[] | "failed" | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let isOver = false;
    setTools(null);
    fetchTools().then(
      (found) => !isOver && setTools(found),
      () => !isOver && setTools("failed"),
    );
    return () => {
      isOver = true;
    };
  }, [tries]);
  return { tools, again: () => setTries(tries + 1) };
}
/** The filters stand in the address: one can send the list to somebody, and the back button works. */
export function ToolsPage({ search, open }: { search: string; open: string }) {
  const word = useWord();
  const { mine } = useShed();
  const { tools, again } = useTools();
  const kinds: readonly FilterKind<Tool>[] = [
    {
      key: "kind",
      kind: "one",
      label: word("kind"),
      get: (one) => one.kind,
      options: (["wood", "metal", "garden"] as const).map((value) => ({
        value,
        label: word(`kind.${value}`),
      })),
    },
    { key: "free", kind: "switch", label: word("free"), get: (one) => one.isFree },
  ];
  const filters = readFilters(search, kinds);
  const nameOf = (one: Tool) => word(one.id as keyof Words);
  const all = Array.isArray(tools)
    ? (tools as readonly Tool[]).map((one) =>
        mine.includes(one.id) ? { ...one, isFree: false } : one,
      )
    : [];
  const shown = filterRows(all, filters, kinds, nameOf);
  const chosen = all.find((one) => one.id === open);
  return (
    <Page gap="l">
      <PageHead title={word("tools")} lead={word("tools.lead")} />
      {tools === "failed" ? (
        <EmptyState
          kind="bad"
          level={2}
          title={word("tools.broken")}
          action={
            <Button kind="main" onClick={again}>
              {word("again")}
            </Button>
          }
        >
          {word("tools.broken.text")}
        </EmptyState>
      ) : (
        <>
          {(all.length > 0 || !tools) && (
            <FilterBar
              kinds={kinds}
              value={filters}
              onChange={(next) => put(`#/tools${writeFilters(next)}`)}
              {...(tools ? { found: shown.length } : {})}
            />
          )}
          <ItemList
            label={word("tools")}
            kind="tiles"
            level={2}
            isLoading={!tools}
            waits={8}
            empty={
              all.length ? (
                <EmptyState
                  level={2}
                  title={word("tools.none")}
                  action={<Button onClick={() => put("#/tools")}>{word("tools.all")}</Button>}
                >
                  {word("tools.none.text")}
                </EmptyState>
              ) : (
                <EmptyState level={2} title={word("tools.empty")}>
                  {word("tools.empty.text")}
                </EmptyState>
              )
            }
          >
            {shown.map((one) => (
              <Item
                key={one.id}
                title={nameOf(one)}
                href={`#/tools/${one.id}${search}`}
                picture={<Board tools={[one]} />}
                badge={<Free tool={one} />}
              />
            ))}
          </ItemList>
        </>
      )}
      <Sheet
        side="auto"
        title={chosen ? nameOf(chosen) : ""}
        isOpen={chosen !== undefined}
        onOpenChange={(isOpen) => !isOpen && go(`#/tools${search}`)}
      >
        {chosen && <One tool={chosen} name={nameOf(chosen)} search={search} />}
      </Sheet>
    </Page>
  );
}
function Free({ tool }: { tool: Tool }) {
  const word = useWord();
  return tool.isFree ? <Badge kind="good">{word("free")}</Badge> : <Badge>{word("lent")}</Badge>;
}
function One({ tool, name, search }: { tool: Tool; name: string; search: string }) {
  const word = useWord();
  const { mail, mine } = useShed();
  const borrow = () => {
    change({ mine: [...mine, tool.id] });
    go(`#/tools${search}`);
    toast(word("borrowed", name), {
      kind: "good",
      onUndo: () => change({ mine }),
    });
  };
  return (
    <Stack gap="l">
      <div style={{ height: "16rem", borderRadius: "var(--k-corner-box)" }}>
        <Board tools={[tool]} />
      </div>
      <Text>{word("start.two.text")}</Text>
      {!tool.isFree ? (
        <Text isStrong>{word("borrow.lent")}</Text>
      ) : mail ? (
        <Button kind="main" size="big" isWide onClick={borrow}>
          {word("borrow")}
        </Button>
      ) : (
        <Button kind="main" size="big" isWide href="#/sign-in">
          {word("borrow.in")}
        </Button>
      )}
    </Stack>
  );
}
