import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  ListTodoIcon,
} from "lucide-react";

import { PageHeader } from "~/lib/components/PageHeader";
import { Badge } from "~/lib/components/ui/badge";
import { Button } from "~/lib/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/lib/components/ui/card";
import { tasksQueryOptions } from "~/lib/queries/tasks";

const dashboardTasks = tasksQueryOptions({ query: "", status: "all" });

export const Route = createFileRoute("/_app/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardTasks),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const { data: tasks } = useSuspenseQuery(dashboardTasks);
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const recent = tasks.slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={`Good to see you, ${user.name.split(" ")[0]}`}
        description="Here’s what is happening across your workspace today."
        actions={
          <Button render={<Link to="/tasks" />}>
            View tasks <ArrowRightIcon data-icon="inline-end" />
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Task summary">
        {[
          {
            label: "Total tasks",
            value: tasks.length,
            icon: ListTodoIcon,
            detail: "Across your workspace",
          },
          {
            label: "Active",
            value: active,
            icon: CircleDotIcon,
            detail: active ? "Ready for your attention" : "You are all caught up",
          },
          {
            label: "Completed",
            value: completed,
            icon: CheckCircle2Icon,
            detail: tasks.length
              ? `${Math.round((completed / tasks.length) * 100)}% completion rate`
              : "Create your first task",
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardHeader>
              <CardDescription>{item.label}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{item.value}</CardTitle>
              <CardAction>
                <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-4.5" />
                </span>
              </CardAction>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {item.detail}
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Recent tasks</CardTitle>
          <CardDescription>Your latest work, updated in real time.</CardDescription>
          <CardAction>
            <Button size="sm" variant="ghost" render={<Link to="/tasks" />}>
              See all <ArrowRightIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="p-0">
          {recent.length ? (
            <ul className="divide-y">
              {recent.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate font-medium ${task.completed ? "text-muted-foreground line-through" : ""}`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Updated{" "}
                      {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                        new Date(task.updatedAt),
                      )}
                    </p>
                  </div>
                  <Badge variant={task.completed ? "secondary" : "outline"}>
                    {task.completed ? "Completed" : "Active"}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-14 text-center">
              <ListTodoIcon className="mx-auto size-9 text-muted-foreground" />
              <p className="mt-3 font-medium">No tasks yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a task to see your dashboard come to life.
              </p>
              <Button className="mt-5" render={<Link to="/tasks" />}>
                Create a task
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
