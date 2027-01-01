import { useState } from "react";
import { PasswordField } from "kitaloo/password-field";

export default function Example() {
  const [password, setPassword] = useState("lantern-gravel-tuba");
  return <PasswordField label="New password" isNew value={password} onChange={setPassword} />;
}
