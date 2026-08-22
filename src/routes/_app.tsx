import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppShell } from "~/lib/components/AppShell";
import { getSession } from "~/lib/server/auth-functions";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ location }) => {
    const session = await getSession();
    if (!session) throw redirect({ to: "/signin", search: { redirect: location.href } });
    return { user: session.user };
  },
  component: ProtectedLayout,
});

function ProtectedLayout() {
  const { user } = Route.useRouteContext();
  return (
    <AppShell user={user}>
      <Outlet />
    </AppShell>
  );
}
