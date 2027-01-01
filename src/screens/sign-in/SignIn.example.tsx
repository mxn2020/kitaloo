import { type SignedIn, SignIn } from "kitaloo/sign-in";
import { toast } from "kitaloo/toast";

const wait = <T,>(value: T) => new Promise<T>((done) => setTimeout(() => done(value), 600));
/** Each address is a person of its own: sign in with two of them, and the page starts afresh in between. */
const who = (mail: string): SignedIn => ({ id: mail.trim().toLowerCase() });

export default function Example() {
  return (
    <SignIn
      brand="Workshop"
      lead="Your repairs, your customers and the calendar of every bench."
      legal="By signing in you agree to our terms."
      adapter={{
        signIn: async (mail, password) => {
          await wait(null);
          if (password === "wrong") throw new Error("Address and password do not belong together.");
          return who(mail);
        },
        sendCode: () => wait(null),
        enterCode: async (mail, code) => {
          await wait(null);
          if (code === "000000") throw new Error("This code is not right. Look again.");
          return who(mail);
        },
        signUp: (mail) => wait(who(mail)),
        newPassword: (mail) => wait(who(mail)),
        startAfresh: () => {
          // In an app: location.assign("/"); return "leaving";
          toast("Another person: everything of the last one is gone");
        },
        onDone: () => void toast("You are in", { kind: "good" }),
      }}
    />
  );
}
