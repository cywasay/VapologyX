// Where to go after logging in: only a page on this site (never another address, never admin), otherwise My account.
export const safeNext = (next: string | null | undefined) =>
  next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") && !next.startsWith("/admin") ? next : "/account";
