import { Button } from "kitaloo/button";
import { PageHead } from "kitaloo/page-head";
import { Grid, Page, Stack } from "kitaloo/stack";
import { Text, Title } from "kitaloo/text";
import { Board } from "../Board";
import { TOOLS } from "../tools";
import { useWord } from "../words";

export function StartPage() {
  const word = useWord();
  return (
    <Page>
      <PageHead
        title={word("start.title")}
        lead={word("start.lead")}
        actions={
          <Button kind="main" size="big" href="#/tools">
            {word("start.see")}
          </Button>
        }
      />
      <div style={{ borderRadius: "var(--k-corner-box)" }}>
        <Board tools={TOOLS} />
      </div>
      <Stack as="section" gap="l">
        <Title>{word("start.how")}</Title>
        <Grid as="ol" gap="l" least="14rem">
          {(["start.one", "start.two", "start.three"] as const).map((key) => (
            <Stack as="li" key={key} gap="xs">
              <Title level={3}>{word(key)}</Title>
              <Text tone="quiet">{word(`${key}.text`)}</Text>
            </Stack>
          ))}
        </Grid>
      </Stack>
    </Page>
  );
}
