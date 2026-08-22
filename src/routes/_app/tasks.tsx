import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { useDeferredValue, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "~/lib/components/PageHeader";
import { Badge } from "~/lib/components/ui/badge";
import { Button } from "~/lib/components/ui/button";
import { Card, CardContent } from "~/lib/components/ui/card";
import { Checkbox } from "~/lib/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/lib/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/lib/components/ui/dropdown-menu";
import { Field, FieldError, FieldLabel } from "~/lib/components/ui/field";
import { Input } from "~/lib/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/lib/components/ui/select";
import { Skeleton } from "~/lib/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/lib/components/ui/table";
import { Textarea } from "~/lib/components/ui/textarea";
import { taskKeys, tasksQueryOptions } from "~/lib/queries/tasks";
import { createTask, deleteTask, updateTask } from "~/lib/server/tasks";
import {
  createTaskSchema,
  type CreateTaskInput,
  type Task,
  type TaskFilter,
} from "~/schema";

export const Route = createFileRoute("/_app/tasks")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(tasksQueryOptions({ query: "", status: "all" })),
  component: TasksPage,
});

type Status = "all" | "active" | "completed";

function TasksPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const filter: TaskFilter = { query: deferredQuery, status };
  const options = tasksQueryOptions(filter);
  const { data: tasks = [], isLoading, isFetching } = useQuery(options);

  const refresh = () => queryClient.invalidateQueries({ queryKey: taskKeys.all });

  const createMutation = useMutation({
    mutationFn: (data: CreateTaskInput) => createTask({ data }),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: options.queryKey });
      const previous = queryClient.getQueryData<Task[]>(options.queryKey);
      const now = new Date();
      const optimistic: Task = {
        id: crypto.randomUUID(),
        ownerId: user.id,
        title: data.title.trim(),
        description: data.description || null,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      queryClient.setQueryData<Task[]>(options.queryKey, (current = []) => [
        optimistic,
        ...current,
      ]);
      return { previous };
    },
    onError: (_error, _data, context) => {
      queryClient.setQueryData(options.queryKey, context?.previous);
      toast.error("Task could not be created");
    },
    onSuccess: () => {
      setEditorOpen(false);
      toast.success("Task created");
    },
    onSettled: refresh,
  });

  const updateMutation = useMutation({
    mutationFn: updateTask,
    onMutate: async ({ data }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshots = queryClient.getQueriesData<Task[]>({ queryKey: taskKeys.all });
      queryClient.setQueriesData<Task[]>({ queryKey: taskKeys.all }, (current) =>
        current?.map((task) =>
          task.id === data.id
            ? {
                ...task,
                ...data,
                dueDate:
                  data.dueDate === undefined
                    ? task.dueDate
                    : data.dueDate
                      ? new Date(data.dueDate)
                      : null,
                updatedAt: new Date(),
              }
            : task,
        ),
      );
      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      context?.snapshots.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error("Your change was rolled back");
    },
    onSuccess: (_result, variables) => {
      if ("title" in variables.data) {
        setEditorOpen(false);
        setEditing(null);
        toast.success("Task updated");
      }
    },
    onSettled: refresh,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onMutate: async ({ data }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshots = queryClient.getQueriesData<Task[]>({ queryKey: taskKeys.all });
      queryClient.setQueriesData<Task[]>({ queryKey: taskKeys.all }, (current) =>
        current?.filter((task) => task.id !== data.id),
      );
      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      context?.snapshots.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.error("Task could not be deleted");
    },
    onSuccess: () => {
      setDeleting(null);
      toast.success("Task deleted");
    },
    onSettled: refresh,
  });

  const openCreate = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Workspace"
        title="Tasks"
        description="A complete, owner-isolated CRUD example for your next product feature."
        actions={
          <Button onClick={openCreate}>
            <PlusIcon /> New task
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="h-10 pl-9"
          />
        </div>
        <Select value={status} onValueChange={(value) => setStatus(value as Status)}>
          <SelectTrigger className="h-10 w-full sm:w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tasks</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="relative">
        {isFetching && !isLoading && (
          <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-t-xl bg-primary/15">
            <span className="block h-full w-1/3 animate-pulse bg-primary" />
          </div>
        )}
        <CardContent className="p-0">
          {isLoading ? (
            <TaskSkeleton />
          ) : tasks.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <span className="sr-only">Status</span>
                  </TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead className="hidden md:table-cell">Due</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="w-12">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={(checked) =>
                          updateMutation.mutate({
                            data: { id: task.id, completed: checked },
                          })
                        }
                        aria-label={
                          task.completed
                            ? `Reopen ${task.title}`
                            : `Complete ${task.title}`
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p
                          className={`font-medium ${task.completed ? "text-muted-foreground line-through" : ""}`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-1 line-clamp-1 max-w-xl text-xs text-muted-foreground">
                            {task.description}
                          </p>
                        )}
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground md:hidden">
                          {task.dueDate ? (
                            <>
                              <CalendarIcon className="size-3" />{" "}
                              {formatDate(task.dueDate)}
                            </>
                          ) : (
                            "No due date"
                          )}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {task.dueDate ? formatDate(task.dueDate) : "—"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant={task.completed ? "secondary" : "outline"}>
                        {task.completed ? "Completed" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${task.title}`}
                            />
                          }
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(task)}>
                            <PencilIcon /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleting(task)}
                          >
                            <Trash2Icon /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyTasks
              filtered={Boolean(query) || status !== "all"}
              onCreate={openCreate}
            />
          )}
        </CardContent>
      </Card>

      {editorOpen && (
        <TaskEditorDialog
          open
          onOpenChange={setEditorOpen}
          task={editing}
          pending={createMutation.isPending || updateMutation.isPending}
          onSubmit={(data) =>
            editing
              ? updateMutation.mutate({ data: { id: editing.id, ...data } })
              : createMutation.mutate(data)
          }
        />
      )}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>
              This permanently removes “{deleting?.title}”. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleting && deleteMutation.mutate({ data: { id: deleting.id } })
              }
            >
              Delete task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaskEditorDialog({
  open,
  onOpenChange,
  task,
  pending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  pending: boolean;
  onSubmit: (data: CreateTaskInput) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(() =>
    task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const input: CreateTaskInput = {
      title,
      description,
      dueDate: dueDate ? new Date(`${dueDate}T12:00:00.000Z`).toISOString() : null,
    };
    const result = createTaskSchema.safeParse(input);
    if (!result.success) {
      const next: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        next[String(issue.path[0])] ??= issue.message;
      });
      setErrors(next);
      return;
    }
    onSubmit(input);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="contents">
          <DialogHeader>
            <DialogTitle>{task ? "Edit task" : "Create task"}</DialogTitle>
            <DialogDescription>
              {task
                ? "Update the details for this task."
                : "Add a focused next step to your workspace."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <Field data-invalid={Boolean(errors.title)}>
              <FieldLabel htmlFor="task-title">Title</FieldLabel>
              <Input
                id="task-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <FieldError>{errors.title}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="task-description">
                Description{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Textarea
                id="task-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={4}
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && <FieldError>{errors.description}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="task-due-date">
                Due date{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </Field>
          </div>
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={pending}>
              {task ? "Save changes" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EmptyTasks({ filtered, onCreate }: { filtered: boolean; onCreate: () => void }) {
  return (
    <div className="px-6 py-16 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted">
        <SearchIcon className="size-5 text-muted-foreground" />
      </span>
      <h2 className="mt-4 font-medium">
        {filtered ? "No matching tasks" : "Your task list is ready"}
      </h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        {filtered
          ? "Try a different search or status filter."
          : "Create your first task to start building momentum."}
      </p>
      {!filtered && (
        <Button className="mt-5" onClick={onCreate}>
          <PlusIcon /> New task
        </Button>
      )}
    </div>
  );
}

function TaskSkeleton() {
  return (
    <div className="space-y-0 divide-y" aria-label="Loading tasks">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 p-4">
          <Skeleton className="size-4 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="hidden h-6 w-20 sm:block" />
        </div>
      ))}
    </div>
  );
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}
