import {
  Link,
  rootRouteId,
  useMatch,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { AlertTriangleIcon, ArrowLeftIcon, RefreshCwIcon } from "lucide-react";

import { Button } from "~/lib/components/ui/button";

export function DefaultCatchBoundary({ error }: Readonly<ErrorComponentProps>) {
  const router = useRouter();
  const isRoot = useMatch({ strict: false, select: (state) => state.id === rootRouteId });

  if (import.meta.env.DEV) console.error(error);

  return (
    <main className="grid min-h-svh place-items-center bg-muted/30 px-6">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangleIcon className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We could not finish that request. Try again, or return to a safe page.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={() => router.invalidate()}>
            <RefreshCwIcon data-icon="inline-start" /> Try again
          </Button>
          <Button
            variant="outline"
            render={
              isRoot ? (
                <Link to="/" />
              ) : (
                <Link
                  to="/"
                  onClick={(event) => {
                    event.preventDefault();
                    window.history.back();
                  }}
                />
              )
            }
          >
            <ArrowLeftIcon data-icon="inline-start" /> {isRoot ? "Home" : "Go back"}
          </Button>
        </div>
      </div>
    </main>
  );
}
