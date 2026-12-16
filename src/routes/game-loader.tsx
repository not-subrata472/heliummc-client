import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const GAME_URL = "/api/public/game-client";
const CHUNK_SIZE = 4_500_000;

type ChunkRange = {
  from: number;
  to: number;
};

export const Route = createFileRoute("/game-loader")({
  head: () => ({
    meta: [
      { title: "HeliumMC Client — loading the game" },
      {
        name: "description",
        content:
          "HeliumMC Client assembles the browser build of Minecraft 1.8 before it starts.",
      },
      { property: "og:title", content: "HeliumMC Client — Minecraft 1.8" },
      {
        property: "og:description",
        content: "The HeliumMC browser client is preparing to launch.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GameLoader,
});

const requestChunk = async (
  start: number,
  end: number,
  signal: AbortSignal,
): Promise<Response> => {
  const response = await fetch(GAME_URL, {
    headers: { Range: `bytes=${start}-${end}` },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `A piece of the game file failed to load (${response.status}).`,
    );
  }

  return response;
};

const readTotalSize = (response: Response): number => {
  const contentRange = response.headers.get("content-range");

  if (contentRange === null) {
    throw new Error("The game file did not report its size.");
  }

  const total = Number(contentRange.slice(contentRange.indexOf("/") + 1));

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("The game file reported an unusable size.");
  }

  return total;
};

const readChunk = async (
  response: Response,
  start: number,
  end: number,
): Promise<ArrayBuffer> => {
  const chunk = await response.arrayBuffer();

  if (chunk.byteLength !== end - start + 1) {
    throw new Error("A piece of the game file arrived incomplete.");
  }

  return chunk;
};

const buildRanges = (total: number): Array<ChunkRange> => {
  const ranges: Array<ChunkRange> = [];

  for (let from = 0; from < total; from += CHUNK_SIZE) {
    ranges.push({ from, to: Math.min(from + CHUNK_SIZE - 1, total - 1) });
  }

  return ranges;
};

function GameLoader(): React.JSX.Element {
  const [percent, setPercent] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let loaded = 0;

    const start = async (): Promise<void> => {
      try {
        const firstResponse = await requestChunk(
          0,
          CHUNK_SIZE - 1,
          controller.signal,
        );
        const total = readTotalSize(firstResponse);
        const pieces = await Promise.all(
          buildRanges(total).map(async (range) => {
            const response =
              range.from === 0
                ? firstResponse
                : await requestChunk(
                    range.from,
                    range.to,
                    controller.signal,
                  );
            const piece = await readChunk(
              response,
              range.from,
              range.to,
            );

            loaded += range.to - range.from + 1;

            if (active) {
              setPercent(Math.round((loaded / total) * 100));
            }

            return piece;
          }),
        );

        if (active) {
          const gameDocument = new Blob(pieces, { type: "text/html" });

          window.location.replace(URL.createObjectURL(gameDocument));
        }
      } catch (error) {
        if (!active) {
          return;
        }

        setFailure(
          error instanceof Error
            ? error.message
            : "The game file could not be loaded.",
        );
      }
    };

    void start();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <main
      className="game-shell game-loader"
      aria-label="HeliumMC Client loading"
    >
      {failure === null ? (
        <>
          <p className="game-loader-title">HeliumMC Client</p>
          <div
            aria-label={`Loading the game, ${percent} percent`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={percent}
            className="game-loader-bar"
            role="progressbar"
          >
            <div className="game-loader-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="game-loader-status">Loading the game — {percent}%</p>
        </>
      ) : (
        <p className="game-loader-status">{failure}</p>
      )}
    </main>
  );
}
