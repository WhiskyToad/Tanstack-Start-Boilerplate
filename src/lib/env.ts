import { z } from "zod";

const clientEnvSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default("TanStarter"),
});

export const clientEnv = clientEnvSchema.parse({
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
});
