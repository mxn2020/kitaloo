import { useMemo } from "react";
import { Account, type AccountAdapter, ProveAgain } from "kitaloo/account";

/** A server in the page's memory, so that everything can be tried. The code is any six digits. */
function makeAdapter(): AccountAdapter {
  const wait = () => new Promise((done) => setTimeout(done, 500));
  let isProven = false;
  const check = async () => {
    await wait();
    if (!isProven) throw new ProveAgain();
  };
  return {
    load: async () => {
      await wait();
      return {
        name: "Karl Drais",
        mail: "karl@example.com",
        hasPassword: false,
        devices: [
          { id: "1", name: "Firefox on Linux", seenAt: new Date(), isHere: true },
          { id: "2", name: "Safari on iPhone", seenAt: new Date(2027, 0, 12), isPhone: true },
          { id: "3", name: "Chrome on Windows", seenAt: new Date(2026, 10, 30) },
        ],
      };
    },
    saveName: wait,
    mailCode: wait,
    changeMail: wait,
    savePassword: wait,
    endDevice: wait,
    endOthers: wait,
    exportData: wait,
    signOut: wait,
    needsOldPassword: false,
    removePassword: wait,
    deleteAccount: check,
    isProven: check,
    sendProof: wait,
    prove: async () => {
      await wait();
      isProven = true;
    },
  };
}

export default function Example() {
  const adapter = useMemo(makeAdapter, []);
  return <Account adapter={adapter} />;
}
