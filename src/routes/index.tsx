import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  CheckIcon,
  DatabaseIcon,
  LockKeyholeIcon,
  PanelsTopLeftIcon,
} from "lucide-react";

import { Logo } from "~/lib/components/Logo";
import { ThemeToggle } from "~/lib/components/ThemeToggle";
import { Badge } from "~/lib/components/ui/badge";
import { Button } from "~/lib/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/lib/components/ui/card";

export const Route = createFileRoute("/")({ component: HomePage });

const features = [
  {
    icon: LockKeyholeIcon,
    title: "Authentication ready",
    description:
      "Email, verification, password reset, sessions, and optional OAuth with Better Auth.",
  },
  {
    icon: DatabaseIcon,
    title: "Portable PostgreSQL",
    description:
      "Drizzle migrations work with Neon, Supabase Postgres, or any standard Postgres host.",
  },
  {
    icon: PanelsTopLeftIcon,
    title: "Product-grade UI",
    description:
      "A focused Base UI component set, responsive shell, themes, and accessible interactions.",
  },
];

function HomePage() {
  return (
    <div className="min-h-svh bg-background">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="flex items-center gap-1" aria-label="Main navigation">
          <ThemeToggle />
          <Button variant="ghost" render={<Link to="/signin" />}>
            Sign in
          </Button>
          <Button render={<Link to="/signup" />}>Get started</Button>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden border-y">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_42%)]" />
          <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-8 lg:py-32">
            <div className="max-w-3xl">
              <Badge variant="secondary" className="mb-6">
                TanStack Start · Better Auth · PostgreSQL
              </Badge>
              <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
                A modern SaaS foundation, without the platform lock-in.
              </h1>
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
                Start with production-minded authentication, a portable database, polished
                product UI, and a complete tasks example.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" render={<Link to="/signup" />}>
                  Create your account <ArrowRightIcon data-icon="inline-end" />
                </Button>
                <Button size="lg" variant="outline" render={<Link to="/signin" />}>
                  Open the dashboard
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {["No proprietary database", "Light and dark themes", "Vercel-ready"].map(
                  (item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <CheckIcon className="size-4 text-primary" />
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <Card className="overflow-hidden border-primary/15 bg-card/90 shadow-2xl shadow-primary/10">
              <CardHeader className="border-b bg-muted/30">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Today</CardTitle>
                    <CardDescription>Your workspace at a glance</CardDescription>
                  </div>
                  <Badge>3 active</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-5">
                {[
                  "Review launch checklist",
                  "Invite the design team",
                  "Publish onboarding update",
                ].map((task, index) => (
                  <div
                    key={task}
                    className="flex items-center gap-3 rounded-xl border bg-background p-3 shadow-sm"
                  >
                    <span
                      className={`grid size-5 place-items-center rounded-md border ${index === 1 ? "border-primary bg-primary text-primary-foreground" : ""}`}
                    >
                      {index === 1 && <CheckIcon className="size-3.5" />}
                    </span>
                    <span
                      className={
                        index === 1 ? "text-muted-foreground line-through" : "font-medium"
                      }
                    >
                      {task}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-medium text-primary">
              Everything you need, nothing you don’t
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              A calmer starting point for serious products.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="shadow-sm">
                <CardHeader>
                  <span className="mb-3 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <feature.icon className="size-5" />
                  </span>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="leading-6">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Logo compact />
          <p>Built to be adapted, owned, and shipped.</p>
        </div>
      </footer>
    </div>
  );
}
