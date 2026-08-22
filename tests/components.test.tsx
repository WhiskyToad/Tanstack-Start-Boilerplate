import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Logo } from "~/lib/components/Logo";
import { Alert, AlertDescription } from "~/lib/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/lib/components/ui/dialog";
import { Skeleton } from "~/lib/components/ui/skeleton";

describe("shared product states", () => {
  it("exposes inline errors to assistive technology", () => {
    render(
      <Alert variant="destructive">
        <AlertDescription>Email is required</AlertDescription>
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
  });

  it("renders accessible dialog titles and descriptions", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Delete task?</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(
      screen.getByRole("dialog", { name: "Delete task?" }),
    ).toHaveAccessibleDescription("This cannot be undone.");
  });

  it("renders branded and loading states", () => {
    const { container } = render(
      <>
        <Logo />
        <Skeleton aria-label="Loading" />
      </>,
    );
    expect(screen.getByText("TanStarter")).toBeVisible();
    expect(container.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
  });
});
