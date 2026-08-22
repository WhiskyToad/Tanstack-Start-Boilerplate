import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[.85fr_1.15fr]">
      <main className="flex flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link to="/" aria-label="TanStarter home">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md border-0 bg-transparent shadow-none sm:border sm:bg-card sm:shadow-sm">
            <CardHeader className="px-0 sm:px-6">
              <CardTitle className="text-2xl">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="px-0 sm:px-6">{children}</CardContent>
          </Card>
        </div>
      </main>
      <aside className="relative hidden overflow-hidden border-l bg-muted/40 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--primary)_20%,transparent),transparent_42%)]" />
        <div className="relative flex h-full flex-col justify-end p-12 xl:p-16">
          <blockquote className="max-w-xl text-3xl font-medium leading-tight tracking-tight">
            “A starter should remove decisions without removing your freedom.”
          </blockquote>
          <p className="mt-5 text-muted-foreground">
            Portable infrastructure. Deliberate product design.
          </p>
        </div>
      </aside>
    </div>
  );
}
