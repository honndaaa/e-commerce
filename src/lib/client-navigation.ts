export function getLoginRedirectUrl(
  fallbackPathname = "/",
  options?: { sessionExpired?: boolean },
): string {
  const rawPath =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`
      : fallbackPathname;

  const safeCallback =
    rawPath.startsWith("/") &&
    !rawPath.startsWith("//") &&
    !rawPath.startsWith("/\\")
      ? rawPath
      : "/";

  const params = new URLSearchParams({ callbackUrl: safeCallback });
  if (options?.sessionExpired) {
    params.set("sessionExpired", "1");
  }

  return `/login?${params.toString()}`;
}
