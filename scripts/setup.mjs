// Run once after `npx convex dev` has created your Convex project:  npm run setup
//
// 1. makes sure .env.local has a BACKEND_SECRET, JWT_SECRET and admin login
// 2. gives the same BACKEND_SECRET to your Convex deployment
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, appendFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const file = ".env.local";
const text = existsSync(file) ? readFileSync(file, "utf8") : "";
const get = (key) => text.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1]?.trim();

if (!get("CONVEX_DEPLOYMENT") && !get("CONVEX_SELF_HOSTED_URL") && !get("NEXT_PUBLIC_CONVEX_URL")) {
  console.error("\nNo Convex project found yet.\nRun `npx convex dev` first, sign in, let it finish, then run `npm run setup` again.\n");
  process.exit(1);
}

const added = [];
const ensure = (key, value) => {
  if (get(key)) return get(key);
  appendFileSync(file, `${text.endsWith("\n") || text === "" ? "" : "\n"}${key}=${value}\n`);
  added.push(key);
  return value;
};

const secret = ensure("BACKEND_SECRET", randomBytes(24).toString("hex"));
ensure("JWT_SECRET", randomBytes(32).toString("hex"));
ensure("ADMIN_EMAIL", "admin@brewhaven.com");
ensure("ADMIN_PASSWORD", "BrewHaven@123");

console.log(added.length ? `Added to .env.local: ${added.join(", ")}` : ".env.local already has everything.");

const res = spawnSync("npx", ["convex", "env", "set", "BACKEND_SECRET", secret], { stdio: "inherit", shell: true });
if (res.status !== 0) {
  console.error("\nCould not set BACKEND_SECRET on Convex. Make sure `npx convex dev` has run at least once, then try again.\n");
  process.exit(res.status ?? 1);
}

console.log("\nAll set. Start the website with:  npm run dev");
console.log("Admin panel: http://localhost:3000/admin  (email and password are in .env.local)\n");
