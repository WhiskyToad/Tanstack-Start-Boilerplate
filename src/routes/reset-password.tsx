import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";

import { authClient } from "~/lib/auth-client";
import { AuthLayout } from "~/lib/components/AuthLayout";
import { useAppForm } from "~/lib/components/forms/app-form";
import { Alert, AlertDescription } from "~/lib/components/ui/alert";
import { Button } from "~/lib/components/ui/button";
import { getSession } from "~/lib/server/auth-functions";
import { resetPasswordSchema } from "~/schema";

const resetSearchSchema = z.object({
  token: z.string().optional(),
  error: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
  validateSearch: resetSearchSchema,
  beforeLoad: async () => {
    if (await getSession()) throw redirect({ to: "/dashboard" });
  },
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const search = Route.useSearch();
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState(
    search.error ? "This reset link is invalid or has expired." : "",
  );
  const form = useAppForm({
    defaultValues: { token: search.token ?? "", password: "", confirmPassword: "" },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: async ({ value }) => {
      setError("");
      const result = await authClient.resetPassword({
        newPassword: value.password,
        token: value.token,
      });
      if (result.error)
        return setError(result.error.message || "Unable to reset your password.");
      setComplete(true);
    },
  });

  if (!search.token || complete) {
    return (
      <AuthLayout
        title={complete ? "Password updated" : "Reset link required"}
        description={
          complete
            ? "You can now sign in with your new password."
            : "Open the link from your password reset email."
        }
      >
        <Button className="w-full" render={<Link to="/signin" />}>
          Continue to sign in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Choose a new password"
      description="Use at least 8 characters and keep it unique."
    >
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
            name="password"
            children={(field) => (
              <field.TextField
                label="New password"
                type="password"
                autoComplete="new-password"
              />
            )}
          />
          <form.AppField
            name="confirmPassword"
            children={(field) => (
              <field.TextField
                label="Confirm password"
                type="password"
                autoComplete="new-password"
              />
            )}
          />
          <form.AppForm>
            <form.SubmitButton>Update password</form.SubmitButton>
          </form.AppForm>
        </form>
      </div>
    </AuthLayout>
  );
}
