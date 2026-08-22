import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";

const csrfMiddleware = createCsrfMiddleware({
  filter: (context) => context.handlerType === "serverFn",
});

const securityMiddleware = createMiddleware().server(async ({ next, request }) => {
  const startedAt = Date.now();
  const url = new URL(request.url);

  setResponseHeaders(
    new Headers({
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
    }),
  );

  if (process.env.NODE_ENV === "production") {
    setResponseHeaders(
      new Headers({
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
      }),
    );
  }

  try {
    return await next();
  } finally {
    console.info(
      JSON.stringify({
        event: "request.complete",
        method: request.method,
        path: url.pathname,
        durationMs: Date.now() - startedAt,
      }),
    );
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [securityMiddleware, csrfMiddleware],
}));
