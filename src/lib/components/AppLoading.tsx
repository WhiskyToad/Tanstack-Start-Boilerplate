import { Spinner } from "~/lib/components/ui/spinner";

export function AppLoading() {
  return (
    <div className="grid min-h-[40svh] place-items-center" role="status">
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner /> Loading
      </span>
    </div>
  );
}
