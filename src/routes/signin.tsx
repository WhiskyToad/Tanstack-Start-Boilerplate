import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { authClient } from "~/lib/auth-client";
import { AuthLayout } from "~/lib/components/AuthLayout";
import { useAppForm } from "~/lib/components/forms/app-form";
import { Alert, AlertDescription } from "~/lib/components/ui/alert";
import { Button } from "~/lib/components/ui/button";
import { Separator } from "~/lib/components/ui/separator";
import { getAuthProviders, getSession } from "~/lib/server/auth-functions";
import { redirectSearchSchema, sanitizeRedirect, signInSchema } from "~/schema";

export const Route = createFileRoute("/signin")({
  validateSearch: redirectSearchSchema,
  beforeLoad: async ({ search }) => {
    if (await getSession()) throw redirect({ to: sanitizeRedirect(search.redirect) });
  },
  loader: () => getAuthProviders(),
  component: SignInPage,
});

function SignInPage() {
  const providers = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  const [error, setError] = useState(search.message ?? "");
  const hasSocial = providers.github || providers.google;
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: signInSchema },
    onSubmit: async ({ value }) => {
      setError("");
      const result = await authClient.signIn.email(value);
      if (result.error) {
        setError(
          result.error.message || "Unable to sign in. Check your details and try again.",
        );
        return;
      }
      await router.invalidate();
      await router.navigate({ to: sanitizeRedirect(search.redirect) });
    },
  });

  const socialSignIn = async (provider: "github" | "google") => {
    await authClient.signIn.social({
      provider,
      callbackURL: sanitizeRedirect(search.redirect),
    });
  };

  return (
    <AuthLayout title="Welcome back" description="Sign in to continue to your workspace.">
      <div className="space-y-5">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {hasSocial && (
          <>
            <div className="grid gap-2 sm:grid-cols-2">
              {providers.github && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => socialSignIn("github")}
                >
                  <span className="font-mono font-bold">GH</span> GitHub
                </Button>
              )}
              {providers.google && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => socialSignIn("google")}
                >
                  <span className="font-bold">G</span> Google
                </Button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">
                OR CONTINUE WITH EMAIL
              </span>
              <Separator className="flex-1" />
            </div>
          </>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-4"
          noValidate
        >
          <form.AppField
            name="email"
            children={(field) => (
              <field.TextField
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />
            )}
          />
          <form.AppField
            name="password"
            children={(field) => (
              <field.TextField
                label="Password"
                type="password"
                autoComplete="current-password"
              />
            )}
          />
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <form.AppForm>
            <form.SubmitButton>Sign in</form.SubmitButton>
          </form.AppForm>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          New to TanStarter?{" "}
          <Link
            to="/signup"
            search={{ redirect: search.redirect }}
            className="font-medium text-foreground hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
