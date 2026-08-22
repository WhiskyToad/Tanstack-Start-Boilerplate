import { createFormHook, createFormHookContexts } from "@tanstack/react-form";

import { Button } from "~/lib/components/ui/button";
import { Field, FieldError, FieldLabel } from "~/lib/components/ui/field";
import { Input } from "~/lib/components/ui/input";
import { Spinner } from "~/lib/components/ui/spinner";

const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();

function TextField({
  label,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  type?: React.HTMLInputTypeAttribute;
  placeholder?: string;
  autoComplete?: string;
}) {
  const field = useFieldContext<string>();
  const error = field.state.meta.errors[0];

  return (
    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input
        id={field.name}
        name={field.name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
        aria-describedby={error ? `${field.name}-error` : undefined}
      />
      {error && (
        <FieldError id={`${field.name}-error`}>
          {typeof error === "string" ? error : (error as { message?: string }).message}
        </FieldError>
      )}
    </Field>
  );
}

function SubmitButton({ children }: { children: React.ReactNode }) {
  const form = useFormContext();

  return (
    <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
      {([canSubmit, isSubmitting]) => (
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!canSubmit || isSubmitting}
        >
          {isSubmitting && <Spinner data-icon="inline-start" />}
          {children}
        </Button>
      )}
    </form.Subscribe>
  );
}

export const { useAppForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton },
  fieldContext,
  formContext,
});
