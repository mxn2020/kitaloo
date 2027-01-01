import { useRef } from "react";

export const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim();
export const isLetter = (event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): boolean => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

/** Letters jump to a row: quickly typed ones count together, the same one again goes to the next row. */
export function useLetters() {
  const typed = useRef({ text: "", at: 0 });
  return {
    /** Still in the middle of a word: a space belongs to it. */
    isTyping: () => typed.current.text !== "" && Date.now() - typed.current.at < 600,
    find: (letter: string, rows: readonly string[], from: number): number => {
      const now = Date.now();
      const text = now - typed.current.at < 600 ? typed.current.text + letter : letter;
      typed.current = { text, at: now };
      const isSame = [...text].every((one) => one === text[0]);
      const wanted = plain(isSame ? letter : text);
      const first = isSame || text.length === 1 ? from + 1 : Math.max(from, 0);
      for (let i = 0; i < rows.length; i++) {
        const at = (first + i) % rows.length;
        if (wanted && plain(rows[at] ?? "").startsWith(wanted)) return at;
      }
      return -1;
    },
  };
}
