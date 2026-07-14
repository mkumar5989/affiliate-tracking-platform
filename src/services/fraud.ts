export function isSuspiciousClick(input: {
  ip?: string;
  userAgent?: string;
  sub1?: string;
}): boolean {
  const ua = (input.userAgent ?? "").toLowerCase();
  if (!input.ip) return true;
  if (ua.includes("bot") || ua.includes("crawler")) return true;
  if ((input.sub1 ?? "").length > 100) return true;
  return false;
}
