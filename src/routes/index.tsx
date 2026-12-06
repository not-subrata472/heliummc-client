import { createFileRoute } from "@tanstack/react-router";
import { Gamepad2 } from "lucide-react";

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
    <main className="migration-shell">
      <section className="migration-content" aria-labelledby="migration-title">
        <Gamepad2 className="migration-symbol" aria-hidden="true" />
        <h1 className="migration-title" id="migration-title">
          HeliumMC Client
        </h1>
        <p className="migration-message">
          The game file is too large to keep with this app.
        </p>
        <p className="migration-note">
          Share a permanent public link to the original game file, and I can
          finish connecting it here.
        </p>
      </section>
    </main>
  );
}
