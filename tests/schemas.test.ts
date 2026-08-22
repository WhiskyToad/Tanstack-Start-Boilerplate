import { describe, expect, it } from "vitest";

import { getAuthEmailContent } from "~/lib/server/email";
import { assertProductionEmailEnv, readServerEnv } from "~/lib/server/env";
import { resolveThemePreference } from "~/lib/theme";
import {
  createTaskSchema,
  matchesTaskFilter,
  sanitizeRedirect,
  signUpSchema,
} from "~/schema";

describe("authentication schemas", () => {
  it("keeps redirects internal", () => {
    expect(sanitizeRedirect("/tasks?status=active")).toBe("/tasks?status=active");
    expect(sanitizeRedirect("https://example.com")).toBe("/dashboard");
    expect(sanitizeRedirect("//example.com")).toBe("/dashboard");
    expect(sanitizeRedirect("/\\example.com")).toBe("/dashboard");
  });

  it("validates sign-up inputs", () => {
    expect(
      signUpSchema.safeParse({ name: "A", email: "bad", password: "short" }).success,
    ).toBe(false);
    expect(
      signUpSchema.safeParse({
        name: "Alex",
        email: "alex@example.com",
        password: "long-enough",
      }).success,
    ).toBe(true);
  });
});

describe("task schemas and filters", () => {
  it("normalises task input", () => {
    const task = createTaskSchema.parse({ title: "  Ship update  ", description: "" });
    expect(task.title).toBe("Ship update");
    expect(task.dueDate).toBeNull();
  });

  it("matches text and completion filters", () => {
    const task = { title: "Ship onboarding", completed: false };
    expect(matchesTaskFilter(task, { query: "ONBOARD", status: "active" })).toBe(true);
    expect(matchesTaskFilter(task, { query: "", status: "completed" })).toBe(false);
  });
});

describe("environment and theme behaviour", () => {
  it("requires email delivery configuration in production", () => {
    const env = readServerEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://localhost/db",
      BETTER_AUTH_URL: "https://app.example.com",
      BETTER_AUTH_SECRET: "a".repeat(32),
      EMAIL_FROM: "App <hello@example.com>",
    });
    expect(() => assertProductionEmailEnv(env)).toThrow(/RESEND_API_KEY/);
  });

  it("resolves system theme preferences", () => {
    expect(resolveThemePreference("system", true)).toBe("dark");
    expect(resolveThemePreference("system", false)).toBe("light");
    expect(resolveThemePreference("light", true)).toBe("light");
  });

  it("selects the correct authentication email content", () => {
    expect(getAuthEmailContent("verification").action).toBe("Verify email");
    expect(getAuthEmailContent("password-reset").heading).toBe("Reset your password");
  });
});
