import { createFileRoute } from "@tanstack/react-router";
import { CORS_HEADERS } from "@/lib/rate-limit.server";
import { handleLibraryRequest } from "@/lib/library.server";

/**
 * Public, read-only library search. See src/lib/library.server.ts for the
 * request shapes and pipeline/migrations/0003_library.sql for the SQL.
 */
export const Route = createFileRoute("/api/library")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),
      GET: async ({ request }) => handleLibraryRequest(request),
      POST: async ({ request }) => handleLibraryRequest(request),
    },
  },
});
