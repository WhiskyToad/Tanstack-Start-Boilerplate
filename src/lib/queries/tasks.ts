import { queryOptions } from "@tanstack/react-query";

import { listTasks } from "~/lib/server/tasks";
import type { TaskFilter } from "~/schema";

export const taskKeys = {
  all: ["tasks"] as const,
  list: (filter: TaskFilter) => [...taskKeys.all, filter] as const,
};

export function tasksQueryOptions(filter: TaskFilter) {
  return queryOptions({
    queryKey: taskKeys.list(filter),
    queryFn: () => listTasks({ data: filter }),
  });
}
