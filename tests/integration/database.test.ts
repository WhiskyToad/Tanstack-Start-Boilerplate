// @vitest-environment node
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const connectionString = process.env.TEST_DATABASE_URL;
const run = connectionString ? describe : describe.skip;
const pool = connectionString ? new Pool({ connectionString }) : undefined;
const firstUser = `test-user-${randomUUID()}`;
const secondUser = `test-user-${randomUUID()}`;

run("PostgreSQL schema and owner isolation", () => {
  beforeAll(async () => {
    await pool!.query(
      'insert into "user" (id, name, email, email_verified) values ($1, $2, $3, true), ($4, $5, $6, true)',
      [
        firstUser,
        "First User",
        `${firstUser}@example.com`,
        secondUser,
        "Second User",
        `${secondUser}@example.com`,
      ],
    );
  });

  afterAll(async () => {
    await pool!.query('delete from "user" where id = any($1)', [[firstUser, secondUser]]);
    await pool!.end();
  });

  it("contains the Better Auth compatibility columns", async () => {
    const result = await pool!.query(
      "select table_name, column_name from information_schema.columns where table_schema = 'public' and table_name = any($1)",
      [["user", "session", "account", "verification"]],
    );
    const columns = new Set(
      result.rows.map((row) => `${row.table_name}.${row.column_name}`),
    );
    expect(columns).toContain("user.email_verified");
    expect(columns).toContain("session.token");
    expect(columns).toContain("account.provider_id");
    expect(columns).toContain("verification.identifier");
  });

  it("creates, updates, filters, and deletes tasks without crossing owners", async () => {
    const created = await pool!.query(
      "insert into tasks (owner_id, title) values ($1, $2), ($3, $4) returning id",
      [firstUser, "Private first task", secondUser, "Private second task"],
    );
    const firstTaskId = created.rows[0].id;
    await pool!.query(
      "update tasks set completed = true, updated_at = now() where id = $1 and owner_id = $2",
      [firstTaskId, firstUser],
    );
    const visibleToFirst = await pool!.query(
      "select * from tasks where owner_id = $1 and completed = true",
      [firstUser],
    );
    const visibleToSecond = await pool!.query(
      "select * from tasks where owner_id = $1 and id = $2",
      [secondUser, firstTaskId],
    );
    expect(visibleToFirst.rows).toHaveLength(1);
    expect(visibleToSecond.rows).toHaveLength(0);
    await pool!.query("delete from tasks where id = $1 and owner_id = $2", [
      firstTaskId,
      firstUser,
    ]);
    const deleted = await pool!.query("select id from tasks where id = $1", [
      firstTaskId,
    ]);
    expect(deleted.rows).toHaveLength(0);
  });
});
