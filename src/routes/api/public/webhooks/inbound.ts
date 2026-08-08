import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

/** Inbound webhook receiver for external integrations. */
export const Route = createFileRoute("/api/public/webhooks/inbound")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["WEBHOOK_SECRET"];
        const body = await request.text();

        if (!secret) {
          return Response.json({ error: "Webhook receiver not configured" }, { status: 503 });
        }

        const signature = request.headers.get("x-nexus-signature") ?? "";
        const expected = createHmac("sha256", secret).update(body).digest("hex");
        const sig = Buffer.from(signature);
        const exp = Buffer.from(expected);
        if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
          return new Response("Invalid signature", { status: 401 });
        }

        let payload: { event?: string; webhook_id?: string; data?: unknown };
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (payload.webhook_id) {
          await supabaseAdmin.from("webhook_deliveries").insert({
            webhook_id: payload.webhook_id,
            event: payload.event ?? "inbound",
            payload: (payload.data ?? {}) as never,
            status_code: 200,
            succeeded: true,
          });
        }

        return Response.json({ received: true });
      },
    },
  },
});
