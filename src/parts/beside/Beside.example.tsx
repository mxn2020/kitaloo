import { Beside } from "kitaloo/beside";
import { Card } from "kitaloo/card";
import { Facts } from "kitaloo/facts";
import { Text } from "kitaloo/text";

export default function Example() {
  return (
    <Beside
      isInSight
      sideWidth="17rem"
      side={
        <Card title="Your berth">
          <Facts
            items={[
              { label: "Nights", value: 3 },
              { label: "Price", value: "€84", isTotal: true },
            ]}
          />
        </Card>
      }
    >
      <Card title="When do you come?">
        <Text>The wide column holds what one works on.</Text>
      </Card>
    </Beside>
  );
}
