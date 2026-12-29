/** @jest-environment node */

import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { openSqlite } from "@/db/connection";

import snapshot from "../../../content/sponsor-seeds/sponsors.json";
import { seedSponsors } from "../../../scripts/seed-sponsors";

describe("local sponsor seed", () => {
  it("initializes a fresh database and preserves subsequent local changes", () => {
    const dir = mkdtempSync(join(tmpdir(), "sponsor-seed-"));
    const path = join(dir, "test.sqlite");
    try {
      expect(seedSponsors(path, true)).toBe(snapshot.length);
      const db = openSqlite(path);
      try {
        const rows = db
          .prepare(
            "SELECT name, note, avatar_data, avatar_mime FROM sponsors WHERE status = 'published' ORDER BY display_order",
          )
          .all();
        expect(rows).toEqual(
          snapshot.map(({ name, note, avatar }) => ({
            name,
            note: note ?? null,
            avatar_data: expect.stringMatching(/^[a-zA-Z0-9+/]+=*$/),
            avatar_mime: `image/${avatar.split(".").pop()}`,
          })),
        );

        db.prepare(
          "UPDATE sponsors SET name = 'edited' WHERE display_order = 0",
        ).run();
        expect(seedSponsors(path, true)).toBe(0);
        expect(
          db.prepare("SELECT name FROM sponsors WHERE display_order = 0").get(),
        ).toEqual({ name: "edited" });
      } finally {
        db.close();
      }
    } finally {
      unlinkSync(path);
      rmdirSync(dir);
    }
  });

  it.each([
    ["NODE_ENV", "production"],
    ["WEBSITE_READ_ONLY", "1"],
  ])("refuses to open a database when %s=%s", (key, value) => {
    const env = jest.replaceProperty(process, "env", {
      ...process.env,
      [key]: value,
    });
    try {
      expect(() => seedSponsors("unused")).toThrow(
        "writable development database",
      );
    } finally {
      env.restore();
    }
  });
});
