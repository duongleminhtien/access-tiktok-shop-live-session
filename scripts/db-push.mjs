// Apply db/schema.sql to the database in DATABASE_URL (or first CLI arg).
// Usage: DATABASE_URL=postgres://... npm run db:push
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const url = process.argv[2] || process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL env var (or pass it as the first argument).");
  process.exit(1);
}

const schemaPath = join(dirname(fileURLToPath(import.meta.url)), "..", "db", "schema.sql");
const schema = readFileSync(schemaPath, "utf8");

const sql = neon(url);

// Split on semicolons that end a statement (handles the DO $$ ... $$ block too)
const statements = [];
let buf = "";
let inDollar = false;
for (const line of schema.split("\n")) {
  if (line.includes("$$")) inDollar = !inDollar && !(line.split("$$").length === 3);
  buf += line + "\n";
  if (!inDollar && line.trimEnd().endsWith(";")) {
    statements.push(buf.trim());
    buf = "";
  }
}
if (buf.trim()) statements.push(buf.trim());

for (const stmt of statements) {
  const head = stmt.split("\n")[0].slice(0, 70);
  process.stdout.write(`→ ${head} ... `);
  await sql.query(stmt);
  console.log("ok");
}
console.log(`\n✅ Schema applied (${statements.length} statements).`);
