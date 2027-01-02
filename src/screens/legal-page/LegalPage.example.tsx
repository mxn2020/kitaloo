import { LegalPage } from "kitaloo/legal-page";

export default function Example() {
  return (
    <LegalPage
      title="Company details"
      lead="Who repairs your bike, and how to reach us."
      updated={new Date("2027-03-02")}
      facts={[
        { label: "Name", value: "Workbench (an example, not a real company)" },
        { label: "Way to write", value: "desk@workbench.example" },
        { label: "VAT number" },
      ]}
      sections={[
        {
          id: "example-storage",
          title: "What we keep",
          content: <p>Your name, your number and what we did to your bike, for two years.</p>,
        },
      ]}
    />
  );
}
