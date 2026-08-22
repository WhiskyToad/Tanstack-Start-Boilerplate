import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";

import { db, pool } from "../src/lib/server/db/index.js";
import { account, tasks, user } from "../src/lib/server/db/schema.js";

const userId = "demo-user";
const email = "demo@example.com";

async function seed() {
  const password = await hashPassword("demo-password");
  await db
    .insert(user)
    .values({ id: userId, name: "Demo User", email, emailVerified: true })
    .onConflictDoUpdate({
      target: user.id,
      set: { name: "Demo User", emailVerified: true, updatedAt: new Date() },
    });
  await db
    .insert(account)
    .values({
      id: "demo-credential-account",
      accountId: userId,
      providerId: "credential",
      userId,
      password,
    })
    .onConflictDoUpdate({ target: account.id, set: { password, updatedAt: new Date() } });
  const existing = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(eq(tasks.ownerId, userId))
    .limit(1);
  if (!existing.length) {
    await db.insert(tasks).values([
      {
        ownerId: userId,
        title: "Explore the dashboard",
        description: "See how server data flows into the product shell.",
      },
      {
        ownerId: userId,
        title: "Create your first feature",
        description: "Use Tasks as a reference for your own CRUD workflow.",
      },
      { ownerId: userId, title: "Configure production email", completed: true },
    ]);
  }
  console.info(`Seeded ${email} (password: demo-password)`);
}

try {
  await seed();
} finally {
  await pool.end();
}
