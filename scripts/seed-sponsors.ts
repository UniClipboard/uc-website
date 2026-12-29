import { mkdirSync, readFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";

import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import snapshot from "../content/sponsor-seeds/sponsors.json";
import { openSqlite } from "../src/db/connection";
import { sponsors } from "../src/db/schema";

export function seedSponsors(path: string, initialize = false) {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.WEBSITE_READ_ONLY === "1"
  ) {
    throw new Error("Sponsor seeding requires a writable development database");
  }

  if (initialize) mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const client = openSqlite(path, initialize);
  try {
    const db = drizzle(client);
    if (initialize) migrate(db, { migrationsFolder: "./drizzle/sqlite" });

    // Serialize the empty check and insert, including concurrent dev starts.
    return db.transaction(
      (tx) => {
        if (tx.select({ id: sponsors.id }).from(sponsors).limit(1).get())
          return 0;
        const rows = snapshot.map(({ avatar, ...profile }, displayOrder) => ({
          ...profile,
          tier: "gold" as const,
          displayOrder,
          avatarData: readFileSync(
            join("content/sponsor-seeds", avatar),
            "base64",
          ),
          avatarMime: `image/${extname(avatar).slice(1)}`,
        }));
        return tx.insert(sponsors).values(rows).run().changes;
      },
      { behavior: "immediate" },
    );
  } finally {
    client.close();
  }
}
