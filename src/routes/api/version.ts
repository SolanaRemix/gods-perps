import { createFileRoute } from "@tanstack/react-router";
import { publicBuildVersion } from "@/lib/build-version";

export const Route = createFileRoute("/api/version")({
  server: {
    handlers: {
      GET: () =>
        Response.json(publicBuildVersion(process.env), {
          headers: { "cache-control": "no-store" },
        }),
    },
  },
});
