import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const emailSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1),
  body: z.string().min(1),
  organizationId: z.string().uuid().optional(),
});

/**
 * Transactional email dispatch. When RESEND_API_KEY is configured the message is
 * sent for real; otherwise it is recorded as an in-app notification fallback.
 */
export const sendEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => emailSchema.parse(input))
  .handler(async ({ data, context }) => {
    const apiKey = process.env["RESEND_API_KEY"];
    const from = process.env["EMAIL_FROM"] ?? "NexusOS <onboarding@resend.dev>";

    if (apiKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ from, to: [data.to], subject: data.subject, html: data.body }),
      });
      if (!res.ok) {
        const detail = await res.text();
        console.error("Email send failed", res.status, detail);
        return { delivered: false, channel: "email" as const, error: "Provider rejected message" };
      }
      return { delivered: true, channel: "email" as const };
    }

    await context.supabase.from("notifications").insert({
      organization_id: data.organizationId ?? null,
      user_id: context.userId,
      type: "system",
      title: data.subject,
      body: data.body,
    });
    return { delivered: true, channel: "in_app" as const };
  });
