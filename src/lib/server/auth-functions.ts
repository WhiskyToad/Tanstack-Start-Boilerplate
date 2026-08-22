import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";

import { auth, authProviders } from "~/lib/server/auth";

export const readSession = createServerOnlyFn(async () => {
  return auth.api.getSession({ headers: getRequestHeaders() });
});

export const requireSession = createServerOnlyFn(async () => {
  const session = await readSession();
  if (!session) throw new Error("Unauthorized");
  return session;
});

export const getSession = createServerFn({ method: "GET" }).handler(() => readSession());

export const getAuthProviders = createServerFn({ method: "GET" }).handler(
  () => authProviders,
);
