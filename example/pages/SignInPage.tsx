import { SignIn } from "kitaloo/sign-in";
import { toast } from "kitaloo/toast";
import { change, go, startAfresh } from "../state";
import { useWord } from "../words";

/** The whole sign-in is one part of the kit; the app only says what happens. */
export function SignInPage() {
  const word = useWord();
  return (
    <SignIn
      lead={word("in.lead")}
      adapter={{
        signIn: async (mail, password) => {
          await new Promise((done) => setTimeout(done, 500));
          if (password.length < 10) throw new Error(word("in.wrong"));
          return { id: mail };
        },
        startAfresh,
        onDone: ({ id }) => {
          change({ mail: id });
          toast(word("welcome"), { kind: "good" });
          go("#/tools");
        },
      }}
    />
  );
}
