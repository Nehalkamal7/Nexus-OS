import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import App from "../App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NexusOS — Intelligent Business Operating System" },
      {
        name: "description",
        content:
          "Unified CRM, HR, Finance, Projects, Inventory, Documents, NOVA AI, and Design System in one enterprise workspace.",
      },
      { property: "og:title", content: "NexusOS — Intelligent Business Operating System" },
      {
        property: "og:description",
        content:
          "Unified CRM, HR, Finance, Projects, Inventory, Documents, NOVA AI, and Design System in one enterprise workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <App />;
}
