import { createFileRoute } from "@tanstack/react-router";

const GAME_FILE_ID = "1NcJW_ZcJkaocRaKqpEe_MAaSn1Mr9SXh";
const GAME_FILE_URL = `https://connector-gateway.lovable.dev/google_drive/drive/v3/files/${GAME_FILE_ID}?alt=media`;
const RANGE_PATTERN = /^bytes=\d*-\d*$/u;
const FORWARDED_HEADERS = [
  "accept-ranges",
  "content-length",
  "content-range",
  "etag",
  "last-modified",
];

const readCredential = (name: string): string | null => {
  const value = process.env[name];

  if (value === undefined || value.length === 0) {
    return null;
  }

  return value;
};

export const Route = createFileRoute("/api/public/game-client")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const lovableApiKey = readCredential("LOVABLE_API_KEY");
        const driveApiKey = readCredential("GOOGLE_DRIVE_API_KEY");

        if (lovableApiKey === null || driveApiKey === null) {
          return new Response("The game file connection is unavailable.", {
            status: 503,
          });
        }

        const requestHeaders = new Headers({
          Authorization: `Bearer ${lovableApiKey}`,
          "X-Connection-Api-Key": driveApiKey,
        });
        const range = request.headers.get("range");
        const isRanged = range !== null && RANGE_PATTERN.test(range);

        if (isRanged && range !== null) {
          requestHeaders.set("Range", range);
        }

        const upstream = await fetch(GAME_FILE_URL, {
          headers: requestHeaders,
        });

        if (!upstream.ok) {
          const errorBody = await upstream.text();

          return new Response(errorBody, {
            status: upstream.status,
            headers: {
              "Content-Type":
                upstream.headers.get("content-type") ??
                "text/plain; charset=utf-8",
            },
          });
        }

        const responseHeaders = new Headers();

        for (const headerName of FORWARDED_HEADERS) {
          const value = upstream.headers.get(headerName);

          if (value !== null) {
            responseHeaders.set(headerName, value);
          }
        }

        // A ranged slice is reassembled by the loader page, so its bytes must stay
        // exact: the dev server appends a live-reload tag to HTML responses.
        responseHeaders.set(
          "Content-Type",
          isRanged ? "application/octet-stream" : "text/html; charset=utf-8",
        );
        responseHeaders.set(
          "Content-Disposition",
          'inline; filename="HeliumMC-Client.html"',
        );
        responseHeaders.set("Cache-Control", "public, max-age=300");
        responseHeaders.set("Vary", "Range");

        return new Response(upstream.body, {
          status: upstream.status,
          headers: responseHeaders,
        });
      },
    },
  },
});
