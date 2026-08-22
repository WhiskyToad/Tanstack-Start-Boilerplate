import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { authClient } from "~/lib/auth-client";
import { AuthLayout } from "~/lib/components/AuthLayout";
import { useAppForm } from "~/lib/components/forms/app-form";
import { Alert, AlertDescription } from "~/lib/components/ui/alert";
import { Button } from "~/lib/components/ui/button";
import { Separator } from "~/lib/components/ui/separator";
import { getAuthProviders, getSession } from "~/lib/server/auth-functions";
import { redirectSearchSchema, sanitizeRedirect, signUpSchema } from "~/schema";

export const Route = createFileRoute("/signup")({
  validateSearch: redirectSearchSchema,
  beforeLoad: async ({ search }) => {
    if (await getSession()) throw redirect({ to: sanitizeRedirect(search.redirect) });
  },
  loader: () => getAuthProviders(),
  component: SignUpPage,
});

function SignUpPage() {
  const providers = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  const [error, setError] = useState("");
  const form = useAppForm({
    defaultValues: { name: "", email: "", password: "" },
    validators: { onSubmit: signUpSchema },
    onSubmit: async ({ value }) => {
      setError("");
      const result = await authClient.signUp.email(value);
      if (result.error) {
        setError(result.error.message || "Unable to create your account.");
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
    <AuthLayout
      title="Create your account"
      description="Start with a workspace you can make your own."
    >
      <div className="space-y-5">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {(providers.github || providers.google) && (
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
              <span className="text-xs text-muted-foreground">OR USE EMAIL</span>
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
            name="name"
            children={(field) => (
              <field.TextField
                label="Name"
                placeholder="Alex Morgan"
                autoComplete="name"
              />
            )}
          />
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
                autoComplete="new-password"
              />
            )}
          />
          <p className="text-xs leading-5 text-muted-foreground">
            Use at least 8 characters. By continuing, you agree to adapt this starter
            responsibly.
          </p>
          <form.AppForm>
            <form.SubmitButton>Create account</form.SubmitButton>
          </form.AppForm>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/signin"
            search={{ redirect: search.redirect }}
            className="font-medium text-foreground hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
