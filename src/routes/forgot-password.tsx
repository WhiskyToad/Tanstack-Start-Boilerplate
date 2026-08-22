import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { CheckCircle2Icon } from "lucide-react";
import { useState } from "react";

import { authClient } from "~/lib/auth-client";
import { AuthLayout } from "~/lib/components/AuthLayout";
import { useAppForm } from "~/lib/components/forms/app-form";
import { Alert, AlertDescription } from "~/lib/components/ui/alert";
import { Button } from "~/lib/components/ui/button";
import { getSession } from "~/lib/server/auth-functions";
import { forgotPasswordSchema } from "~/schema";

export const Route = createFileRoute("/forgot-password")({
  beforeLoad: async () => {
    if (await getSession()) throw redirect({ to: "/dashboard" });
  },
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const form = useAppForm({
    defaultValues: { email: "" },
    validators: { onSubmit: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      setError("");
      const result = await authClient.requestPasswordReset({
        email: value.email,
        redirectTo: "/reset-password",
      });
      if (result.error)
        return setError(result.error.message || "Unable to send the reset email.");
      setSent(true);
    },
  });

  return (
    <AuthLayout
      title="Reset your password"
      description="We’ll send a secure reset link if an account exists."
    >
      {sent ? (
        <div className="space-y-5 text-center">
          <CheckCircle2Icon className="mx-auto size-12 text-primary" />
          <p className="text-sm leading-6 text-muted-foreground">
            Check your inbox and follow the link to choose a new password.
          </p>
          <Button variant="outline" className="w-full" render={<Link to="/signin" />}>
            Back to sign in
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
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
            <form.AppForm>
              <form.SubmitButton>Send reset link</form.SubmitButton>
            </form.AppForm>
          </form>
          <p className="text-center text-sm">
            <Link to="/signin" className="font-medium hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
