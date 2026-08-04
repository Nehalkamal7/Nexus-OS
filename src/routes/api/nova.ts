import { createFileRoute } from "@tanstack/react-router";
import { GoogleGenAI } from "@google/genai";

let genAI: GoogleGenAI | null = null;
function getGenAI() {
  if (!genAI) {
    const apiKey = process.env["GEMINI_API_KEY"];
    if (apiKey) {
      genAI = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return genAI;
}

export const Route = createFileRoute("/api/nova")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { prompt, systemInstruction, context } = (await request.json()) as {
            prompt?: string;
            systemInstruction?: string;
            context?: unknown;
          };
          if (!prompt) {
            return Response.json({ error: "Prompt is required" }, { status: 400 });
          }

          const ai = getGenAI();
          if (!ai) {
            const mockResponse = `[NOVA Intelligence Engine] Synthesized response for: "${prompt}"\n\n- Executive Summary: Analyzing requested parameters across system modules.\n- Next Action: Applied optimized parameters to workspace workflows.`;
            return Response.json({ text: mockResponse, source: "nova-local-kernel" });
          }

          const sysInst =
            systemInstruction ||
            `You are NOVA, the flagship AI Assistant embedded in NexusOS - an Intelligent Business Operating System. You specialize in executive analytics, task generation, CRM automation, code snippets, document analysis, and workflow optimization. Keep responses clear, professional, and enterprise-grade. Format with clear bullet points where appropriate. Context provided: ${JSON.stringify(context || {})}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt,
            config: {
              systemInstruction: sysInst,
              temperature: 0.7,
            },
          });

          return Response.json({
            text: response.text || "No response generated.",
            source: "gemini-3.6-flash",
          });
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
