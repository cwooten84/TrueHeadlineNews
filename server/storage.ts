import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./config/env";

// PostgreSQL connection
const connectionString = env.DATABASE_URL;
const client = postgres(connectionString);
export const db = drizzle(client);

// Re-export for backwards compatibility
export const storage = {
  db,
};
