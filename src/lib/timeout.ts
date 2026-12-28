/** Stops waiting for a slow outside service, so a page or button never hangs on it. */
export function withTimeout<T>(work: Promise<T>, ms = 8000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Wix timed out")), ms); });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}
