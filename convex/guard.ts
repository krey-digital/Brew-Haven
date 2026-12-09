/**
 * Every function in this project needs the BACKEND_SECRET. Only the Next.js server knows it,
 * so the database can only be used through the website's own code, even though the
 * Convex deployment URL itself is public.
 */
export function assertSecret(secret: string) {
  const expected = process.env.BACKEND_SECRET;
  if (!expected) {
    throw new Error("BACKEND_SECRET is not set on this Convex deployment. Run `npm run setup` (or `npx convex env set BACKEND_SECRET ...`).");
  }
  // compare every character so the time taken doesn't reveal how much matched
  let diff = secret.length ^ expected.length;
  for (let i = 0; i < expected.length; i++) diff |= (secret.charCodeAt(i) || 0) ^ expected.charCodeAt(i);
  if (diff !== 0) throw new Error("Unauthorized");
}
