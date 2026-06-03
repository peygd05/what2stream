// Aplica supabase/schema.sql a la base de datos de Supabase vía el pooler.
// Uso: DBREF=<ref> DBPASS=<password> node scripts/apply-schema.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";

const { Client } = pg;
const here = dirname(fileURLToPath(import.meta.url));
const sql = readFileSync(join(here, "..", "supabase", "schema.sql"), "utf8");

const ref = process.env.DBREF;
const password = process.env.DBPASS;
if (!ref || !password) {
  console.error("Faltan DBREF/DBPASS");
  process.exit(1);
}

// Regiones más comunes primero (us-east-1 es la por defecto de Supabase).
const regions = [
  "us-east-1", "us-east-2", "us-west-1", "us-west-2",
  "sa-east-1",
  "eu-west-1", "eu-west-2", "eu-central-1", "eu-north-1",
  "ap-southeast-1", "ap-southeast-2", "ap-south-1",
  "ap-northeast-1", "ap-northeast-2", "ca-central-1",
];
const prefixes = ["aws-0", "aws-1"];

const candidates = [];
for (const region of regions) {
  for (const p of prefixes) {
    candidates.push({
      label: `${p}-${region}`,
      host: `${p}-${region}.pooler.supabase.com`,
      port: 5432,
      user: `postgres.${ref}`,
    });
  }
}

let client = null;
for (const c of candidates) {
  const candidate = new Client({
    host: c.host,
    port: c.port,
    user: c.user,
    password,
    database: "postgres",
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000,
  });
  try {
    await candidate.connect();
    console.log(`CONECTADO via ${c.label} (${c.host}:${c.port})`);
    client = candidate;
    break;
  } catch (e) {
    const msg = e.message || String(e);
    // Solo mostramos pistas útiles, no el ruido de DNS.
    if (!/ENOTFOUND|EAI_AGAIN|not found/i.test(msg)) {
      console.log(`${c.label}: ${msg}`);
    }
    try { await candidate.end(); } catch {}
  }
}

if (!client) {
  console.error("\nNo se encontró la región. Necesito la cadena de conexión (Settings -> Database -> Connection string).");
  process.exit(2);
}

try {
  await client.query(sql);
  const { rows } = await client.query(
    "select table_name from information_schema.tables where table_schema='public' and table_name in ('profiles','user_subscriptions') order by table_name",
  );
  console.log("Esquema aplicado. Tablas creadas: " + rows.map((r) => r.table_name).join(", "));
} catch (e) {
  console.error("ERROR ejecutando el esquema: " + e.message);
  process.exitCode = 3;
} finally {
  await client.end();
}
