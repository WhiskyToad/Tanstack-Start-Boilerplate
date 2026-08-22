import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, ilike } from "drizzle-orm";

import { requireSession } from "~/lib/server/auth-functions";
import { db } from "~/lib/server/db";
import { tasks } from "~/lib/server/db/schema";
import {
  createTaskSchema,
  deleteTaskSchema,
  taskFilterSchema,
  updateTaskSchema,
} from "~/schema";

export const listTasks = createServerFn({ method: "GET" })
  .validator(taskFilterSchema)
  .handler(async ({ data }) => {
    const { user } = await requireSession();
    const statusCondition =
      data.status === "active"
        ? eq(tasks.completed, false)
        : data.status === "completed"
          ? eq(tasks.completed, true)
          : undefined;
    const searchCondition = data.query
      ? ilike(tasks.title, `%${data.query}%`)
      : undefined;

    return db
      .select()
      .from(tasks)
      .where(and(eq(tasks.ownerId, user.id), statusCondition, searchCondition))
      .orderBy(desc(tasks.createdAt));
  });

export const createTask = createServerFn({ method: "POST" })
  .validator(createTaskSchema)
  .handler(async ({ data }) => {
    const { user } = await requireSession();
    const [created] = await db
      .insert(tasks)
      .values({
        ownerId: user.id,
        title: data.title,
        description: data.description || null,
        dueDate: data.dueDate,
      })
      .returning();
    return created;
  });

export const updateTask = createServerFn({ method: "POST" })
  .validator(updateTaskSchema)
  .handler(async ({ data }) => {
    const { user } = await requireSession();
    const { id, ...changes } = data;
    const values = {
      ...(changes.title === undefined ? {} : { title: changes.title }),
      ...(changes.description === undefined
        ? {}
        : { description: changes.description || null }),
      ...(changes.dueDate === undefined ? {} : { dueDate: changes.dueDate }),
      ...(changes.completed === undefined ? {} : { completed: changes.completed }),
      updatedAt: new Date(),
    };
    const [updated] = await db
      .update(tasks)
      .set(values)
      .where(and(eq(tasks.id, id), eq(tasks.ownerId, user.id)))
      .returning();

    if (!updated) throw new Error("Task not found");
    return updated;
  });

export const deleteTask = createServerFn({ method: "POST" })
  .validator(deleteTaskSchema)
  .handler(async ({ data }) => {
    const { user } = await requireSession();
    const [deleted] = await db
      .delete(tasks)
      .where(and(eq(tasks.id, data.id), eq(tasks.ownerId, user.id)))
      .returning({ id: tasks.id });

    if (!deleted) throw new Error("Task not found");
    return deleted;
  });
