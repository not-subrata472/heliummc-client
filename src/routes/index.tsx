import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HeliumMC Client — Minecraft 1.8 in your browser" },
      {
        name: "description",
        content: "Launch the HeliumMC browser client and play Minecraft 1.8.",
      },
      {
        property: "og:title",
        content: "HeliumMC Client — Minecraft 1.8 in your browser",
      },
      {
        property: "og:description",
        content: "Launch the HeliumMC browser client and play Minecraft 1.8.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="game-shell" aria-label="HeliumMC Client">
      <iframe
        className="game-frame"
        src="/api/public/game-client"
        title="HeliumMC Client"
        allow="fullscreen; gamepad; pointer-lock; clipboard-read; clipboard-write"
        allowFullScreen
      />
    </main>
  );
}
