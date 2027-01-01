/** Words people try first. The list is short on purpose: length counts for more than any list. */
const COMMON = /pass|wort|wacht|qwer|asdf|1234|abcd|letmein|welcome|admin|iloveyou|hallo|geheim/gi;

/**
 * How hard a password is to guess, 0 to 4, without sending it anywhere. It counts what guessing would cost: how many
 * different kinds of characters, how many characters that are not repetition, rows or well-known words.
 */
export function strengthOf(password: string, ownWords: readonly string[] = []): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  let rest = password.replace(COMMON, "·");
  for (const word of ownWords)
    if (word.length > 2) rest = rest.split(new RegExp(escape(word), "i")).join("·");
  let kinds = 0;
  if (/[a-z]/.test(rest)) kinds += 26;
  if (/[A-Z]/.test(rest)) kinds += 26;
  if (/\d/.test(rest)) kinds += 10;
  if (/[^a-zA-Z\d]/.test(rest)) kinds += 20;
  let counted = 0;
  for (let i = 0; i < rest.length; i++) {
    const step = rest.charCodeAt(i) - rest.charCodeAt(i - 1);
    // A repeated letter or the next one in the row adds next to nothing.
    counted += i > 0 && Math.abs(step) <= 1 ? 0.25 : 1;
  }
  const bits = counted * Math.log2(Math.max(2, kinds));
  if (password.length < 8 || bits < 34) return 1;
  if (bits < 50) return 2;
  return bits < 72 ? 3 : 4;
}
const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
