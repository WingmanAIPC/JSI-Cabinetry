// Post-sign-in destinations come from the query string, so they are attacker
// controlled. Only same-site paths under the expected area are honoured.
export function safeNextPath(input: unknown, area: "/rep" | "/admin") {
  if (typeof input !== "string" || input.length > 512) return area;
  // Reject protocol-relative, backslash and control-character tricks outright.
  if (!input.startsWith("/") || input.startsWith("//")) return area;
  if (/[\\\u0000-\u001f\u007f]/.test(input)) return area;

  let parsed: URL;
  try {
    parsed = new URL(input, "https://internal.invalid");
  } catch {
    return area;
  }
  if (parsed.origin !== "https://internal.invalid") return area;

  const path = parsed.pathname;
  if (path !== area && !path.startsWith(`${area}/`)) return area;
  if (path.startsWith(`${area}/login`)) return area;
  return `${path}${parsed.search}`;
}
