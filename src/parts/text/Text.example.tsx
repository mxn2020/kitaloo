import { Stack } from "kitaloo/stack";
import { Text, Title } from "kitaloo/text";

export default function Example() {
  return (
    <Stack gap="s">
      <Title>Before you ride home</Title>
      <Text size="lead">Look at the brakes, the light and the tyres.</Text>
      <Text>A tyre with enough air gives way under your thumb only a little.</Text>
      <Text size="small" tone="quiet">
        We check all three for nothing while you wait.
      </Text>
    </Stack>
  );
}
