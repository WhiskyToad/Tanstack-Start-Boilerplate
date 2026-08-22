import { z } from "zod";

export const taskFilterSchema = z.object({
  query: z.string().trim().max(100).default(""),
  status: z.enum(["all", "active", "completed"]).default("all"),
});

const optionalDueDate = z
  .union([z.iso.datetime(), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value ? new Date(value) : null));

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
  description: z.string().trim().max(1_000).optional().default(""),
  dueDate: optionalDueDate,
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  id: z.uuid(),
  completed: z.boolean().optional(),
});

export const deleteTaskSchema = z.object({ id: z.uuid() });

export type TaskFilter = z.input<typeof taskFilterSchema>;
export type CreateTaskInput = z.input<typeof createTaskSchema>;
export type UpdateTaskInput = z.input<typeof updateTaskSchema>;
export type Task = {
  id: string;
  ownerId: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export function matchesTaskFilter(
  task: Pick<Task, "title" | "completed">,
  filter: TaskFilter,
) {
  const parsed = taskFilterSchema.parse(filter);
  const matchesQuery = task.title
    .toLocaleLowerCase()
    .includes(parsed.query.toLocaleLowerCase());
  const matchesStatus =
    parsed.status === "all" ||
    (parsed.status === "completed" ? task.completed : !task.completed);
  return matchesQuery && matchesStatus;
}
