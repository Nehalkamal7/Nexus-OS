import { createFileRoute } from "@tanstack/react-router";

type IncomingMessage = { role: "user" | "assistant" | "system"; content: string };

export const Route = createFileRoute("/api/nova")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            prompt?: string;
            systemInstruction?: string;
            context?: unknown;
            history?: IncomingMessage[];
          };
          const { prompt, systemInstruction, context, history } = body;

          if (!prompt) {
            return Response.json({ error: "Prompt is required" }, { status: 400 });
          }

          const apiKey = process.env["LOVABLE_API_KEY"];
          if (!apiKey) {
            const mockResponse = `[NOVA Intelligence Engine] Synthesized response for: "${prompt}"\n\n- Executive Summary: Analyzing requested parameters across system modules.\n- Next Action: Applied optimized parameters to workspace workflows.`;
            return Response.json({ text: mockResponse, source: "nova-local-kernel" });
          }

          const sysInst =
            systemInstruction ||
            `You are NOVA, the flagship AI Assistant embedded in NexusOS - an Intelligent Business Operating System. You specialize in executive analytics, task generation, CRM automation, code snippets, document analysis, and workflow optimization. Keep responses clear, professional, and enterprise-grade. Format with clear bullet points where appropriate. Context provided: ${JSON.stringify(context || {})}`;

          const messages = [
            { role: "system", content: sysInst },
            ...(Array.isArray(history)
              ? history
                  .filter((m) => m && typeof m.content === "string" && m.content.trim())
                  .slice(-20)
                  .map((m) => ({
                    role: m.role === "assistant" ? "assistant" : "user",
                    content: m.content,
                  }))
              : []),
            { role: "user", content: prompt },
          ];

          const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
              "X-Lovable-AIG-SDK": "fetch",
            },
            body: JSON.stringify({
              model: "google/gemini-3.6-flash",
              messages,
            }),
          });

          if (!res.ok) {
            const detail = await res.text();
            console.error("NOVA gateway error:", res.status, detail);
            if (res.status === 429) {
              return Response.json(
                {
                  error: "Rate limited",
                  fallbackText:
                    "NOVA is receiving too many requests right now. Please retry in a moment.",
                },
                { status: 429 },
              );
            }
            if (res.status === 402) {
              return Response.json(
                {
                  error: "Credits required",
                  fallbackText:
                    "NOVA needs additional AI credits before it can process this request.",
                },
                { status: 402 },
              );
            }
            return Response.json(
              {
                error: "NOVA engine error",
                details: detail,
                fallbackText:
                  "NOVA experienced a temporary interruption. Please retry your request.",
              },
              { status: 500 },
            );
          }

          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const text = data.choices?.[0]?.message?.content || "No response generated.";

          return Response.json({ text, source: "gemini-3.6-flash" });
        } catch (error: any) {
          console.error("NOVA AI Error:", error);
          return Response.json(
            {
              error: "NOVA engine error",
              details: error?.message || "Internal error",
              fallbackText:
                "NOVA experienced a temporary interruption. Please retry your request.",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});
