import { type SignedIn, SignIn } from "kitaloo/sign-in";
import { toast } from "kitaloo/toast";

const wait = <T,>(value: T) => new Promise<T>((done) => setTimeout(() => done(value), 600));
const me: SignedIn = { id: "example" };

export default function Example() {
  return (
    <SignIn
      brand="Workshop"
      lead="Your repairs, your customers and the calendar of every bench."
      legal="By signing in you agree to our terms."
      adapter={{
        signIn: async (_mail, password) => {
          await wait(null);
          if (password === "wrong") throw new Error("Address and password do not belong together.");
          return me;
        },
        sendCode: () => wait(null),
        enterCode: async (_mail, code) => {
          await wait(null);
          if (code === "000000") throw new Error("This code is not right. Look again.");
          return me;
        },
        signUp: () => wait(me),
        newPassword: () => wait(me),
        startAfresh: () => location.reload(),
        onDone: () => void toast("You are in", { kind: "good" }),
      }}
    />
  );
}
