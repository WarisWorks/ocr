import { createFileRoute } from "@tanstack/react-router";

/**
 * Web Share Target endpoint (see site.webmanifest). The service worker
 * normally answers this POST itself and keeps the shared files on the device;
 * this route only runs when no worker is active yet (first visit, or a browser
 * without one). The files are not stored on the server: the user lands on the
 * scanner and can pick the file again.
 */
export const Route = createFileRoute("/share-target")({
  server: {
    handlers: {
      POST: async () => new Response(null, { status: 303, headers: { Location: "/?shared=0" } }),
      GET: async () => new Response(null, { status: 302, headers: { Location: "/" } }),
    },
  },
});
