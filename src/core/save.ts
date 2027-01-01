/** Storage that may be closed (private mode) or hold nonsense: then the usual value counts, and nothing breaks. */
export function recall<T>(key: string, isRight: (value: unknown) => value is T): T | undefined {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return undefined;
    const value: unknown = JSON.parse(text);
    return isRight(value) ? value : undefined;
  } catch {
    return undefined;
  }
}
export function keep(key: string, value: unknown): void {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // It works for this visit only.
  }
}
/** Runs a promise and turns whatever it throws into a sentence. */
export async function trouble(work: () => unknown, otherwise: string): Promise<string | undefined> {
  try {
    const answer = await work();
    return typeof answer === "string" && answer ? answer : undefined;
  } catch (error) {
    return error instanceof Error && error.message ? error.message : otherwise;
  }
}
