import { Badge } from "kitaloo/badge";
import { Button } from "kitaloo/button";
import { Card } from "kitaloo/card";
import { Grid, Row, Stack } from "kitaloo/stack";

export default function Example() {
  return (
    <Stack gap="l" style={{ width: "100%" }}>
      <Row spread="between">
        <strong>Two bikes are ready</strong>
        <Button kind="main">Call both</Button>
      </Row>
      <Grid least="11rem">
        <Card title="City bike" level={3}>
          <Badge kind="good">Ready</Badge>
        </Card>
        <Card title="Cargo bike" level={3}>
          <Badge kind="good">Ready</Badge>
        </Card>
      </Grid>
    </Stack>
  );
}
