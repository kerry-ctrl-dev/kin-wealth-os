const AUTH_RETURN_ORIGIN = "https://malingu.invalid";

/** Accept a local return path without allowing browser URL parsing to escape the app origin. */
export function safeAuthReturnPath(next: unknown): string | undefined {
  if (
    typeof next !== "string" ||
    next.length === 0 ||
    next.length > 2048 ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(next)
  ) {
    return undefined;
  }

  try {
    const destination = new URL(next, AUTH_RETURN_ORIGIN);
    if (
      destination.origin !== AUTH_RETURN_ORIGIN ||
      destination.username ||
      destination.password
    ) {
      return undefined;
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return undefined;
  }
}