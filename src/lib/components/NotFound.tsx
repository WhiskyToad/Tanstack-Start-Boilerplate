import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon, SearchXIcon } from "lucide-react";

import { Button } from "~/lib/components/ui/button";

export function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6">
      <div className="max-w-md text-center">
        <SearchXIcon className="mx-auto size-10 text-muted-foreground" />
        <p className="mt-5 text-sm font-medium text-primary">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted-foreground">
          The page may have moved, or the address may be incorrect.
        </p>
        <Button className="mt-7" render={<Link to="/" />}>
          <ArrowLeftIcon data-icon="inline-start" /> Back home
        </Button>
      </div>
    </main>
  );
}
