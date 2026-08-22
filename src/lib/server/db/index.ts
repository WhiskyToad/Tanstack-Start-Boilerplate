import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { serverEnv } from "~/lib/server/env";
import * as schema from "./schema";

const globalDatabase = globalThis as typeof globalThis & {
  tanstarterPool?: Pool;
};

export const pool =
  globalDatabase.tanstarterPool ??
  new Pool({
    connectionString: serverEnv.DATABASE_URL,
    max: serverEnv.VERCEL ? 10 : 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  });

if (serverEnv.VERCEL) attachDatabasePool(pool);
if (serverEnv.NODE_ENV !== "production") globalDatabase.tanstarterPool = pool;

export const db = drizzle(pool, { schema });
