import { createFileRoute } from "@tanstack/react-router";

const GAME_FILE_ID = "18jvDHQXPMpECeRwNiQPDv4eNr5LOo_9S";
const GAME_FILE_URL = `https://connector-gateway.lovable.dev/google_drive/drive/v3/files/${GAME_FILE_ID}?alt=media`;

export const Route = createFileRoute("/api/public/game-client")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const lovableApiKey = process.env["LOVABLE_API_KEY"];
        const driveApiKey = process.env["GOOGLE_DRIVE_API_KEY"];

        if (
          typeof lovableApiKey !== "string" ||
          lovableApiKey.length === 0 ||
          typeof driveApiKey !== "string" ||
          driveApiKey.length === 0
        ) {
          return new Response("The game file connection is unavailable.", {
            status: 503,
          });
        }

        const requestHeaders = new Headers({
          Authorization: `Bearer ${lovableApiKey}`,
          "X-Connection-Api-Key": driveApiKey,
        });
        const range = request.headers.get("range");

        if (range !== null && /^bytes=\d*-\d*$/.test(range)) {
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
                upstream.headers.get("content-type") ?? "text/plain; charset=utf-8",
            },
          });
        }

        const responseHeaders = new Headers();

        for (const headerName of [
          "accept-ranges",
          "content-length",
          "content-range",
          "etag",
          "last-modified",
        ]) {
          const value = upstream.headers.get(headerName);

          if (value !== null) {
            responseHeaders.set(headerName, value);
          }
        }

        responseHeaders.set("Content-Type", "text/html; charset=utf-8");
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